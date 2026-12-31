import json,math,collections
C=json.load(open(__import__("pathlib").Path(__file__).with_name("catalogue-rails.json")));P={p["id"]:p for p in C["pieces"]}
assert len(P)==len(C["pieces"])
R=lambda v,a:(v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a))
# 1 : chaque trajet (segments) doit relier exactement ses ports
for p in P.values():
  for q in p["paths"] or []:
    if q["to"] is None: continue
    a,b=p["ports"][q["from"]],p["ports"][q["to"]];x,y,h=a["x"],a["y"],math.radians(a["heading"]+180)
    for s in q["segs"]:
      if s["t"]=="arc":t=math.radians(s["a"]);d=(s["R"]*math.sin(abs(t)),math.copysign(s["R"]*(1-math.cos(t)),t))
      else:t=0;d=(s.get("L") or s["dx"],s.get("dy",0))
      d=R(d,h);x+=d[0];y+=d[1];h+=t
    e=math.hypot(x-b["x"],y-b["y"]);da=(math.degrees(h)-b["heading"]+180)%360-180
    assert e<.05 and abs(da)<.01,(p["id"],q,e,da)
print("trajets internes OK")
for s in C["sets"]:
  for k in s["tracks"] or {}:assert k in P,k
  known=sum((s["tracks"]or{}).values())+sum(v or 0 for v in (s["other"]or{}).values())
  print(s["id"],s["declared_pieces"],"compté",known)
used={k for g in("pieces","accessories","sets") for o in C[g] for k in o["sources"]};assert used<=set(C["sources"]);print("sources inutilisées",set(C["sources"])-used)
def run(brand,seq,start=(0,0,0)):
  x,y,h=start;prev=None;first=None;bad=0
  for it in seq:
    c,i,o,f=(it+(0,1,False)[len(it)-1:]) if isinstance(it,tuple) else (it,0,1,False)
    p=P[f"{brand}:{c}"];m=-1 if f else 1;a,b=p["ports"][i],p["ports"][o]
    ha=math.radians(m*a["heading"]);r=h+math.pi-ha
    d=R((b["x"]-a["x"],m*(b["y"]-a["y"])),r);x+=d[0];y+=d[1];h=r+math.radians(m*b["heading"])
    if prev and prev==a["g"]:bad+=1
    first=first or a["g"];prev=b["g"]
  return x,y,math.degrees(h)%360,bad+(first==prev)
def show(n,brand,seq):
  x,y,h,b=run(brand,seq);h=(h+180)%360-180;print(f"{n:52s} écart {math.hypot(x,y):6.2f} mm  angle {h:6.2f}°  conflits {b}  joints {len(seq)}")
f=("E",0,1,True)
show("BRIO cercle 8E","brio",["E"]*8)
show("BRIO ovale 8E+4D","brio",(["D"]*2+["E"]*4)*2)
show("BRIO petit cercle 8E1","brio",["E1"]*8)
show("BRIO chien-os 2D=3A ovale","brio",["D","D"]+["E"]*4+["A"]*3+["E"]*4)
show("BRIO 8 à plat 12E 4A 1H (croisement 90°)","brio",[("H",0,1,False),"A"]+["E"]*6+["A",("H",2,3,False),"A"]+[f]*6+["A"])
show("BRIO losange ondulé 16E","brio",(["E"]*3+[f])*4)
show("BRIO boucle avec L à la place d'un A","brio",(["L"]+["E"]*4+["A"]+["E"]*4))
show("BRIO boucle avec T à la place d'un D","brio",(["T"]+["E"]*4+["D"]+["E"]*4))
# L + M joints par la courbe, H1 au milieu
X,Y,H,_=run("brio",[("L",0,2,False),("M",2,0,True)]);print("L+M :",round(H,1),"° sortie",round(X,1),round(Y,1),"; vide jusqu'au croisement",round(X-144,1),"mm, moitié de H1 = 58")
show("LILLABO cercle 8","lillabo",["LB-B45"]*8);show("LILLABO cercle 16 demi-courbes","lillabo",["LB-B22"]*16)
show("LILLABO ovale 2x205","lillabo",(["LB-205"]+["LB-B45"]*4)*2)
show("LILLABO ovale mixte 6 B45 + 4 B22","lillabo",["LB-B45"]*4+["LB-B45","LB-B22","LB-B22","LB-B22","LB-B22","LB-B45"])
a=[("LB-Y2",0,1,False),"LB-240",("LB-Y1",1,0,True)];b_=[("LB-Y2",0,2,False),"LB-240",("LB-Y1",2,0,True)]
show("LILLABO ovale + évitement","lillabo",a+["LB-B45"]*4+["LB-146","LB-240","LB-146"]+["LB-B45"]*4);
u,v=run("lillabo",a),run("lillabo",b_);print("  deux branches de l'évitement, écart",round(math.hypot(u[0]-v[0],u[1]-v[1]),2),u[2:],v[2:])
show("LIDL 4 K160 + 4 K80 (Mon premier train)","lidl",(["K160"]*2+["K80"]*2)*2)
show("LIDL cercle","lidl",["K160"]*8)
show("LIDL ovale avec W295 / G150","lidl",["W295-F"]+["K160"]*4+["G150"]+["K160"]*4)
