import os

icons_dir = '/home/pc/coding_Lab/personal/projects/skills-icons-main/icons'
skill_icons_dir = os.path.join(icons_dir, 'skill-icons')

icons_files = [f for f in os.listdir(icons_dir) if f.endswith('.svg')]
skill_files = [f for f in os.listdir(skill_icons_dir) if f.endswith('.svg')]

def normalize(name):
    n = name.replace('.svg', '').lower()
    n = n.replace('-dark', '').replace('-light', '')
    return n

icons_norm = set(normalize(f) for f in icons_files)

missing = []
for sf in skill_files:
    sn = normalize(sf)
    
    sn_map = {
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
        'reactquery': 'reactquery' # wait maybe reactquery is not in icons
    }
    # actually let's just see without mapping first
    # if I can't find it exactly, and I can't find it mapped
    mapped_sn = sn_map.get(sn, sn)
    
    # Let's see if either sn or mapped_sn is in icons_norm
    if sn not in icons_norm and mapped_sn not in icons_norm:
        # try appending js or css as a fallback?
        if sn + 'js' not in icons_norm and sn + 'css' not in icons_norm:
            missing.append(sf)
            
print("Missing icons:")
for m in sorted(missing):
    print(m)
