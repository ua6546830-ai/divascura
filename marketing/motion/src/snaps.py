import re,json,sys
h=open(sys.argv[1]).read(); spec=json.loads('['+re.search(r'const SPEC = \[\n(.*?)\n\];',h,re.S).group(1)+']')
s=0.15; ts=[]
for L in spec: d=L['d']; ts+= [round(s+0.35,2), round(s+0.85*d,2)]; s+=d
print(','.join(map(str,ts)))
