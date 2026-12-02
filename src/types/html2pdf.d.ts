declare module "html2pdf.js" {
  interface Html2PdfOptions {
    margin?: number | [number, number] | [number, number, number, number];
    filename?: string;
    image?: { type?: "jpeg" | "png" | "webp"; quality?: number };
    html2canvas?: {
      scale?: number;
      useCORS?: boolean;
      backgroundColor?: string;
    };
    jsPDF?: {
      unit?: "mm" | "pt" | "px" | "in";
      format?: string | [number, number];
      orientation?: "portrait" | "landscape";
    };
  }

  interface Html2PdfWorker {
    set(options: Html2PdfOptions): Html2PdfWorker;
    from(element: HTMLElement): Html2PdfWorker;
    save(filename?: string): Promise<void>;
  }

  function html2pdf(): Html2PdfWorker;
  export default html2pdf;
}
