"""Copy recognized art packs into the local, ignored library. Never delete the originals."""
from pathlib import Path
from zipfile import ZipFile
import sys
import hashlib
import tempfile
import subprocess

root = Path(__file__).resolve().parents[1]
src = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'assets/retro'
store = root / 'assets/kho'
packs = {
    'Pixel_Mart': 'vat-pham/pixel-mart',
    'crafting_materials': 'vat-pham/crafting-materials',
    'Tiny Wonder RPG Icons Pack FREE': 'vat-pham/tiny-wonder-icons',
    'Zombies Free ver': 'quai-vat/zombies-free',
    'Free': 'nhan-vat/free-64x128',
    'GandalfHardcore City Tiles': 'canh-vat/gandalf-city',
    'Tiny, Tiny Heroes - Animals': 'thu/tiny-heroes-animals',
    'TopDown Vehicles v1.17': 'phuong-tien/topdown-vehicles',
    'mystic_woods_free_2.1': 'canh-vat/mystic-woods-21',
    'mystic_woods_free_2.2': 'canh-vat/mystic-woods-22',
    'Sunny-land-files': 'canh-vat/sunny-land',
    'GodotProject': 'canh-vat/sunny-godot',
    'sunny-land-phaser-project': 'canh-vat/sunny-phaser',
    'SunnyLand Music': 'am-thanh/sunny-music',
    'Music by Pascal Belisle': 'am-thanh/pascal-music',
    'potions': 'vat-pham/potion-icons',
    'items': 'vat-pham/item-icons',
    'items_outdated': 'vat-pham/item-icons-legacy',
    'freeversion.png': 'giao-dien/wooden-buttons',
    'MinifolksVillagers': 'nhan-vat/minifolks-villagers',
    'ase': 'nhan-vat/minifolks-villagers',
    'Free Christmas Special Pack': 'le-hoi/christmas-elv',
    'The Male adventurer - Free': 'nhan-vat/male-adventurer',
    'The Female Adventurer - Free': 'nhan-vat/female-adventurer',
    'SuperRetroWorld_CharacterPack_Full': 'nhan-vat/super-retro-world',
    'Cozy_Lands_Basic_v1.3': 'canh-vat/cozy-lands',
    '25.07 - Free Mana Seed RPG Starter Pack': 'nhan-vat/mana-seed',
    'free-office-pixel-art': 'canh-vat/office-arlantr',
    'Tiny Swords': 'canh-vat/tiny-swords-010',
    'Tiny Swords (Free Pack)': 'canh-vat/tiny-swords-free',
    'Modern_Interiors_Free_v2.2': 'canh-vat/modern-interiors',
    'Top-Down_Retro_Interior': 'canh-vat/retro-interior',
    'Pixel Art Top Down - Basic v1.2.3': 'canh-vat/top-down-basic',
    'Free - Raven Fantasy Icons': 'vat-pham/raven-fantasy',
    'Tiny RPG Character Asset Pack -Demo Soldier&Orc': 'nhan-vat/tiny-rpg-demo',
    'Tiny RPG Character Asset Pack v1.02 -Free Soldier&Orc': 'nhan-vat/tiny-rpg-102',
    'Tiny RPG Character Asset Pack v1.03b -Free Soldier&Orc': 'nhan-vat/tiny-rpg-103b',
    'Tiny RPG Character Asset Pack 01 v2.0 -Free Soldier&Orc': 'nhan-vat/tiny-rpg-200',
    'UIBundleFree': 'giao-dien/ui-bundle',
    'Complete_UI_Essential_Pack_Free': 'giao-dien/ui-essential',
    'LunarNewYear_Pixel_Pack_v1.02': 'le-hoi/lunar-new-year',
    'Pixel-Lanterns-Spring-Festival-Icons-Lite-Free': 'le-hoi/spring-lanterns',
    'ShuPixel_LunarNewYearIcons_Vol1_Free_v1.0': 'le-hoi/shu-lunar-icons',
}
for name in ['age-of-sail', 'china-festival', 'dia-de-muertos', 'india-festival',
             'indonesia-pasar-malam', 'retro', 'thai-night-market', 'wafu-teahouse']:
    suffix = '-ui-free-sample' if name in ['indonesia-pasar-malam', 'thai-night-market', 'wafu-teahouse'] else '-pixel-ui-free-sample'
    packs[name + suffix] = 'giao-dien/' + name

def write(path, data):
    if path.exists():
        if path.read_bytes() != data:
            raise ValueError(f'Đã có tệp khác cùng tên: {path}')
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)

def unpack_bsdtar(archive, dest):
    # Local RAR and 7z archives. Copy only art, sources and notes.
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run(['bsdtar', '-xf', archive, '-C', folder], check=True)
        for f in Path(folder).rglob('*'):
            if f.is_symlink() or not f.is_file() or f.suffix.lower() not in {'.png', '.aseprite', '.txt', '.gif'}:
                continue
            write(dest / f.relative_to(folder), f.read_bytes())

def load(archive, dest):
    if archive.suffix in {'.7z', '.rar'}:
        unpack_bsdtar(archive, dest)
        saved = dest.name + '-ase.7z' if archive.name == 'ase.7z' else archive.name
        write(store / '_goc' / saved, archive.read_bytes())
        return
    with ZipFile(archive) as z:
        limit_mb = 300 if dest.name == 'topdown-vehicles' else 128
        if sum(f.file_size for f in z.infolist()) > limit_mb * 1024**2:
            raise ValueError(archive)
        for info in z.infolist():
            rel = Path(info.filename)
            if info.is_dir() or '__MACOSX' in rel.parts or rel.name == '.DS_Store' or rel.suffix.lower() == '.url':
                continue
            if rel.is_absolute() or '..' in rel.parts or not (dest / rel).resolve().is_relative_to(store.resolve()):
                raise ValueError(rel)
            if archive.stem in {'GodotProject', 'sunny-land-phaser-project'}:
                if rel.suffix.lower() not in {'.png', '.gif', '.ogg', '.wav', '.mp3', '.txt', '.pdf'}:
                    continue
            write(dest / rel, z.read(info))
    write(store / '_goc' / archive.name, archive.read_bytes())

seen = set()
for file in sorted([*src.glob('*.zip'), *src.glob('*.7z'), *src.glob('*.rar')], key=lambda p: (p.stem.endswith(' (1)'), p.name)):
    stem = file.stem.removesuffix(' (1)')
    # Free.zip is a generic name. Only accept this exact animation set.
    if stem == 'Free' and file.suffix == '.zip':
        with ZipFile(file) as z:
            if set(z.namelist()) != {f'Free/64X128_{pose}_Free.png' for pose in ('Idle', 'Runing', 'Walking')}:
                print('Chưa phân loại:', file.name)
                continue
    if stem not in packs or (stem == 'Free' and file.suffix != '.zip'):
        print('Chưa phân loại:', file.name)
        continue
    with file.open('rb') as stream:
        digest = hashlib.sha256()
        for block in iter(lambda: stream.read(1024**2), b''):
            digest.update(block)
        data = digest.digest()
    if data in seen:
        print('Trùng nội dung:', file.name)
        continue
    seen.add(data)
    load(file, store / packs[stem])
    print(packs[stem])
for sheet, pack in [('items_sheet.png', 'items'), ('items_outdated_sheet.png', 'items_outdated'),
                    ('potions-Sheet.png', 'potions')]:
    if (src / sheet).is_file():
        write(store / packs[pack] / sheet, (src / sheet).read_bytes())
license_file = src / 'PenzillaDesign_StandardLicense.pdf'
if license_file.is_file():
    write(store / 'canh-vat/retro-interior' / license_file.name, license_file.read_bytes())
subprocess.run(['node', root / 'tools/kho.js', store], check=True)
