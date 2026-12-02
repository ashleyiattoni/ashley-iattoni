// Rasterize every page of a PDF to PNG using macOS PDFKit (no poppler needed).
// Usage: osascript -l JavaScript pdf-render.js <in.pdf> <out-prefix> [maxEdgePx=1400]
// Writes <out-prefix>-p1.png, -p2.png, ...
ObjC.import("PDFKit");
ObjC.import("AppKit");

function run(argv) {
  var doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0]));
  var out = argv[1];
  var edge = parseInt(argv[2] || "1400", 10);
  var n = doc.pageCount;
  for (var i = 0; i < n; i++) {
    var img = doc.pageAtIndex(i).thumbnailOfSizeForBox($.NSMakeSize(edge, edge), 0);
    var rep = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);
    var png = rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $());
    png.writeToFileAtomically(out + "-p" + (i + 1) + ".png", true);
  }
  return n;
}
