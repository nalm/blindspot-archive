function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 36)
    .replace(/^_+|_+$/g, "");
  return cleaned || "blindspot-summary";
}

function getDateStamp(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

async function waitForRenderReady(): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );
}

async function captureCardDataUrl(element: HTMLElement): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  await waitForRenderReady();
  const { toPng } = await import("html-to-image");
  const rect = element.getBoundingClientRect();
  const width = Math.max(1200, Math.round(rect.width));
  const height = Math.max(600, Math.round(rect.height));

  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: "#f6f3ec",
    width,
    height,
  });

  return { dataUrl, width, height };
}

export async function downloadSummaryPng(
  element: HTMLElement,
  title: string
): Promise<void> {
  const { dataUrl } = await captureCardDataUrl(element);
  const link = document.createElement("a");
  link.download = `사각지대요약_${sanitizeFilename(title)}_${getDateStamp()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadSummaryPdf(
  element: HTMLElement,
  title: string
): Promise<void> {
  const { dataUrl, width, height } = await captureCardDataUrl(element);
  const { jsPDF } = await import("jspdf");

  // A4 Landscape (297mm x 210mm) with clean archival paper background
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  // Fill entire page with matching warm paper tone so margins blend seamlessly
  pdf.setFillColor(246, 243, 236);
  pdf.rect(0, 0, pageW, pageH, "F");

  const margin = 8;
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;
  const imgRatio = width / height;

  let drawW = maxW;
  let drawH = drawW / imgRatio;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * imgRatio;
  }

  const offsetX = (pageW - drawW) / 2;
  const offsetY = (pageH - drawH) / 2;

  pdf.addImage(dataUrl, "PNG", offsetX, offsetY, drawW, drawH, undefined, "FAST");
  pdf.save(`사각지대요약_${sanitizeFilename(title)}_${getDateStamp()}.pdf`);
}
