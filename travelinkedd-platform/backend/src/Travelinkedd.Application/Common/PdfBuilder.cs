using System.Text;

namespace Travelinkedd.Application.Common;

public static class PdfBuilder
{
    public static byte[] BuildTextPdf(IReadOnlyCollection<string> lines)
    {
        var textCmds = new StringBuilder("BT /F1 10 Tf 40 760 Td 14 TL ");
        foreach (var line in lines)
        {
            var safe = line.Replace("\\", "\\\\").Replace("(", "\\(").Replace(")", "\\)");
            textCmds.Append($"({safe}) Tj T* ");
        }
        textCmds.Append("ET");
        var streamContent = textCmds.ToString();

        var pdf = new StringBuilder();
        pdf.AppendLine("%PDF-1.4");
        var objs = new List<string>
        {
            "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
            "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
            "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj",
            $"4 0 obj\n<< /Length {Encoding.ASCII.GetByteCount(streamContent)} >>\nstream\n{streamContent}\nendstream\nendobj",
            "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj"
        };

        var offsets = new List<int>();
        foreach (var o in objs)
        {
            offsets.Add(Encoding.ASCII.GetByteCount(pdf.ToString()));
            pdf.AppendLine(o);
        }
        var xrefPos = Encoding.ASCII.GetByteCount(pdf.ToString());
        pdf.AppendLine($"xref\n0 {objs.Count + 1}\n0000000000 65535 f ");
        foreach (var off in offsets) pdf.AppendLine($"{off:D10} 00000 n ");
        pdf.AppendLine($"trailer\n<< /Size {objs.Count + 1} /Root 1 0 R >>\nstartxref\n{xrefPos}\n%%EOF");
        return Encoding.ASCII.GetBytes(pdf.ToString());
    }
}
