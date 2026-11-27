declare module "qr.js/lib/QRCode" {
  class QRCode {
    constructor(typeNumber: number, errorCorrectLevel: number);
    addData(data: string): void;
    make(): void;
    getModuleCount(): number;
    isDark(row: number, col: number): boolean;
  }
  export default QRCode;
}

declare module "qr.js/lib/ErrorCorrectLevel" {
  const ErrorCorrectLevel: {
    L: 1;
    M: 0;
    Q: 3;
    H: 2;
  };
  export default ErrorCorrectLevel;
}
