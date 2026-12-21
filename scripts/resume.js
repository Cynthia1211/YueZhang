import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function readResume(directory) {
  const files = readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.pdf$/i.test(entry.name));
  if (files.length !== 1) {
    throw new Error(`Expected exactly one resume PDF in ${directory}; found ${files.length}. Keep only the version intended for publication.`);
  }
  const pdf = readFileSync(join(directory, files[0].name));
  if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error('The selected resume is not a valid PDF.');
  return pdf;
}

export function resumePlugin(directory) {
  return {
    name: 'portfolio-resume',
    configureServer(server) {
      server.middlewares.use('/resume.pdf', (request, response, next) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return next();
        try {
          const pdf = readResume(directory);
          response.setHeader('Content-Type', 'application/pdf');
          response.setHeader('Content-Length', pdf.length);
          response.end(request.method === 'HEAD' ? undefined : pdf);
        } catch (error) {
          response.statusCode = 500;
          response.end(error.message);
        }
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'resume.pdf', source: readResume(directory) });
    },
  };
}
