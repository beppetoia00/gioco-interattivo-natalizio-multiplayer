// Funzione Vercel: QR code in SVG.
import { handleQr } from '../server/rpc.js';

export default function handler(req, res) { return handleQr(req, res); }
