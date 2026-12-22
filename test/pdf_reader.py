"""Optional macOS integration test. Use only synthetic files and a debug format runner."""
import io
import json
import os
import subprocess
import unittest

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas
from pypdf import PdfReader, PdfWriter
from pypdf.constants import UserAccessPermissions as Permissions
from pypdf.generic import NameObject, NumberObject


def document(label, scan=False):
    result = io.BytesIO()
    canvas = Canvas(result, pagesize=(612, 792), invariant=True)
    canvas.drawString(50, 640, label)
    canvas.showPage()
    if scan:
        image = Image.new('RGB', (1200, 600), 'white')
        font = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 76)
        ImageDraw.Draw(image).text((80, 200), 'MUSEUM REVIEW 2026', font=font, fill='black')
        canvas.drawImage(ImageReader(image), 6, 300, 600, 300)
        canvas.showPage()
    canvas.save()
    return result.getvalue()


def samples():
    a = document('Collection A', True)
    b = document('Review B')
    files = {'A.pdf': a, 'B.pdf': b, 'broken.pdf': b[:-20]}
    for name in ['signed', 'locked', 'restricted', 'nocopy']:
        writer = PdfWriter(clone_from=io.BytesIO(b))
        if name == 'signed':
            # Synthetic signing flag, no certificate or claim of signature validity.
            writer.root_object[NameObject('/SigFlags')] = NumberObject(3)
        else:
            writer.encrypt('test' if name == 'locked' else '', 'owner',
                           permissions_flag=Permissions.EXTRACT if name != 'nocopy' else Permissions.PRINT)
        result = io.BytesIO()
        writer.write(result)
        files[name + '.pdf'] = result.getvalue()
    return files


def run(files, params, action='inspect'):
    header = json.dumps(dict(profile='pdf', action=action, params=params, hasSource=True,
                             extensionName=None if action == 'inspect' else 'pdf',
                             sizes=list(map(len, files)))).encode()
    raw = subprocess.check_output([os.environ['AIDES_FORMAT_RUNNER']],
                                  input=len(header).to_bytes(4, 'big') + header + b''.join(files), timeout=15)
    end = 4 + int.from_bytes(raw[:4], 'big')
    return json.loads(raw[4:end]), raw[end:]


class Reading(unittest.TestCase):
    def test_source_pages(self):
        files = samples()
        reply, _ = run([files['A.pdf']], {'pages': [2, 1]})
        info = reply['result']
        self.assertTrue(info['canCopy'] and info['canAssemble'])
        self.assertEqual([p['hasText'] for p in info['pages']], [False, True])
        reply, _ = run([files['B.pdf']], {'query': 'review', 'pages': [1]})
        self.assertEqual(reply['result']['pages'][0]['text'].strip(), 'Review B')

    def test_permissions(self):
        files = samples()
        for name in ['broken', 'locked', 'nocopy']:
            self.assertIn('error', run([files[name + '.pdf']], {'pages': [1]})[0])
        for name in ['signed', 'restricted']:
            data = run([files[name + '.pdf']], {'pages': [1]})[0]['result']
            self.assertEqual(data['signed'], name == 'signed')
            self.assertFalse(data['canAssemble'])


if __name__ == '__main__':
    unittest.main()
