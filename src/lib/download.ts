import JSZip from "jszip";

export type DownloadFile = {
  name: string;
  content: string;
};

// ZIP plano: los archivos quedan en la raíz, sin carpetas
export async function createZipBytes(
  files: DownloadFile[],
): Promise<Uint8Array> {
  const zip = new JSZip();
  for (const file of files) zip.file(file.name, file.content);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Se libera después para no cortar la descarga en algunos navegadores
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(filename: string, content: string) {
  saveBlob(
    new Blob([content], { type: "text/markdown;charset=utf-8" }),
    filename,
  );
}

export async function downloadZip(files: DownloadFile[], zipName: string) {
  const bytes = await createZipBytes(files);
  saveBlob(new Blob([bytes as BlobPart], { type: "application/zip" }), zipName);
}

// Copia al portapapeles; si el navegador no lo permite, usa el método antiguo
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Cae al método alternativo
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.className = "fixed -top-96 opacity-0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
