const aiBillFile = document.querySelector("#billFile");
const aiBillButton = document.querySelector("#readBillAI");
const localBillButton = document.querySelector("#readBillLocal");

function aiBillMessage(message, hideAfter) {
  const progress = document.querySelector("#billProgress");
  progress.classList.remove("hidden");
  document.querySelector("#billProgressText").textContent = message;
  if (hideAfter) setTimeout(() => progress.classList.add("hidden"), hideAfter);
}

function fileToBase64(file) {
  return file.arrayBuffer().then(buffer => {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 32768) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 32768));
    }
    return btoa(binary);
  });
}

async function prepareBillForAI(file) {
  if (file.size > 20 * 1024 * 1024) throw new Error("Choose a bill smaller than 20 MB.");
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    if (file.size > 10 * 1024 * 1024) throw new Error("PDF bills must be smaller than 10 MB.");
    return { fileName: file.name, mimeType: "application/pdf", fileBase64: await fileToBase64(file) };
  }
  if (!file.type.startsWith("image/")) throw new Error("Choose a photo or PDF bill.");
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error("This photo format cannot be opened here. Save it as JPG or PNG and try again."); }
  const maxSide = 3200, scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve, reject) => canvas.toBlob(
    value => value ? resolve(value) : reject(new Error("Could not prepare this photo. Try a JPG image.")),
    "image/jpeg",
    0.94
  ));
  return { fileName: file.name.replace(/\.[^.]+$/, "") + ".jpg", mimeType: "image/jpeg", fileBase64: await fileToBase64(blob) };
}

async function readBillWithAI(file) {
  if (!file || !cloudClient) return;
  aiBillButton.disabled = true;
  aiBillMessage(t("aiBusy"));
  try {
    const prepared = await prepareBillForAI(file);
    const { data, error } = await cloudClient.functions.invoke("parse-purchase-bill", {
      body: prepared
    });
    if (error) {
      let message = error.message || "AI reading failed.";
      if (error.context && typeof error.context.json === "function") {
        const details = await error.context.json().catch(() => null);
        if (details && details.error) message = details.error;
      }
      throw new Error(message);
    }
    if (data && data.error) throw new Error(data.error);
    const bill = data && data.bill;
    if (!bill || !Array.isArray(bill.items)) throw new Error("The AI returned no item lines.");
    document.querySelector("#billSupplier").value = bill.supplier_name || "";
    document.querySelector("#billInvoice").value = bill.invoice_number || "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(bill.bill_date || "")) {
      document.querySelector("#billDate").value = bill.bill_date;
    }
    document.querySelector("#ocrText").value = JSON.stringify(bill, null, 2);
    const rows = bill.items.map(line => {
      const name = String(line.description || "").trim();
      const item = guessItem(name);
      const quantity = Number(line.quantity) || 0;
      const unitCost = Number(line.unit_cost) || (quantity > 0 ? Number(line.line_total) / quantity : 0);
      return { name, itemId: item ? item.id : "", qty: quantity, cost: unitCost, confidence: line.confidence || "medium" };
    }).filter(line => line.name || line.qty > 0);
    setBillRows(rows);
    document.querySelectorAll(".bill-line").forEach((el, index) => {
      const confidence = rows[index] && rows[index].confidence;
      if (confidence) el.title = t("lowConfidence") + ": " + confidence;
    });
    aiBillMessage(t("aiDone"), 4000);
  } catch (error) {
    aiBillMessage(error.message || "AI reading failed. Try local OCR or a clearer image.", 8000);
  } finally {
    aiBillButton.disabled = !aiBillFile.files.length;
  }
}

aiBillFile.addEventListener("change", () => {
  const ready = !!aiBillFile.files.length;
  aiBillButton.disabled = !ready;
  localBillButton.disabled = !ready;
  if (ready) aiBillMessage("Bill ready. Choose AI reading or local OCR.");
});
document.querySelector("#billDialog").addEventListener("close", () => {
  aiBillFile.value = "";
  aiBillButton.disabled = true;
  localBillButton.disabled = true;
  document.querySelector("#billProgress").classList.add("hidden");
});
aiBillButton.addEventListener("click", () => readBillWithAI(aiBillFile.files[0]));
localBillButton.addEventListener("click", () => readBill(aiBillFile.files[0]));
