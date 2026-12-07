import json, re, sys

cat = json.load(open('src/actors.json', encoding='utf-8'))
rd = open('README.md', encoding='utf-8').read()

order = ['green-building', 'product-certification', 'regional-ecolabels', 'supply-chain', 'compliance', 'other']
blocks = []
for c in order:
    items = [a for a in cat if a['category'] == c]
    if not items:
        continue
    blocks.append('### ' + c + '\n\n| Actor | What it returns |\n|---|---|')
    for a in sorted(items, key=lambda x: x['slug']):
        blocks.append('| [`%s`](%s) | %s |' % (a['slug'], a['url'], a['title']))

new = '## Actor catalog\n\n' + '\n'.join(blocks) + '\n\n'
rd2 = re.sub(r'## Actor catalog.*?(?=## Pricing)', lambda m: new, rd, flags=re.S)
rd2 = rd2.replace('One MCP server, 22 production Apify actors', 'One MCP server, 26 production Apify actors')
rd2 = rd2.replace('22 production Apify actors', '26 production Apify actors')
open('README.md', 'w', encoding='utf-8').write(rd2)
print('actors', len(cat), '| sections', len(blocks), '| compliance', sum(1 for a in cat if a['category'] == 'compliance'))
