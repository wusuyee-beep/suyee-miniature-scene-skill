"""Package only the public skill and explicitly selected repository files."""
from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'artifacts'
VERSION = '0.1.3'
EXCLUDE = {'node_modules', 'dist', '_checks', 'artifacts', '.git', '__pycache__'}

def files(source):
    for file in sorted(source.rglob('*')):
        rel = file.relative_to(source)
        if file.is_file() and not any(p in EXCLUDE for p in rel.parts):
            yield file, rel

def write_archive(target, entries):
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as archive:
        for file, rel in entries:
            archive.write(file, rel.as_posix())

OUT.mkdir(exist_ok=True)
skill = ROOT / 'skills/suyee-miniature-world'
write_archive(OUT / f'suyee-miniature-world-skill-v{VERSION}.zip',
              ((f, Path('suyee-miniature-world') / r) for f, r in files(skill)))
write_archive(OUT / f'suyee-miniature-scene-skill-v{VERSION}.zip',
              ((f, Path('suyee-miniature-scene-skill') / r) for f, r in files(ROOT)))
manifest = {f.name: {'bytes': f.stat().st_size, 'sha256': hashlib.sha256(f.read_bytes()).hexdigest()}
            for f in sorted(OUT.glob(f'*-v{VERSION}.zip'))}
(OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
print(json.dumps(manifest, indent=2))
