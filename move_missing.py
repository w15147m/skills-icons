import os
import shutil

icons_dir = '/home/pc/coding_Lab/personal/projects/skills-icons-main/icons'
skill_icons_dir = os.path.join(icons_dir, 'skill-icons')

icons_files = [f for f in os.listdir(icons_dir) if f.endswith('.svg')]
skill_files = [f for f in os.listdir(skill_icons_dir) if f.endswith('.svg')]

def normalize(name):
    n = name.replace('.svg', '').lower()
    n = n.replace('-dark', '').replace('-light', '')
    return n

icons_norm = set(normalize(f) for f in icons_files)

# Manual overrides for things we KNOW are in icons just under different names
known_mappings = {
    'ae': 'aftereffects',
    'py': 'python',
    'ts': 'typescript',
    'js': 'javascript',
    'postgres': 'postgresql',
    'pr': 'premiere',
    'tailwind': 'tailwindcss',
    'vue': 'vuejs',
    'reactnative': 'reactnative',
    'go': 'golang',
    'cs': 'cs',
    'alpinejs': 'alpinejs',
    'node': 'nodejs',
    'wasm': 'webassembly'
}

missing = []
for sf in skill_files:
    sn = normalize(sf)
    mapped_sn = known_mappings.get(sn, sn)
    
    if sn not in icons_norm and mapped_sn not in icons_norm:
        if sn + 'js' not in icons_norm and sn + 'css' not in icons_norm:
            missing.append(sf)

print(f"Found {len(missing)} missing icons. Moving them...")
for m in missing:
    src = os.path.join(skill_icons_dir, m)
    # Convert 'anthropic.svg' to 'Anthropic.svg' to match the convention in 'icons'
    # Actually, some might be better left as they are, but let's just title case the basename
    base = os.path.splitext(m)[0]
    dst_name = base.title() + ".svg"
    dst = os.path.join(icons_dir, dst_name)
    shutil.move(src, dst)
    print(f"Moved {m} to {dst_name}")
