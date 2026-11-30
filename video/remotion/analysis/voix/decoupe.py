import json, re, subprocess, sys
TXT = {
1: ["Tournois, camps, détections, trois contre trois…","Avant, fallait chercher partout : les réseaux, les groupes, le bouche-à-oreille.","Maintenant, y'a Ébok.","Tous les events basket de France, sur une seule carte.","Tu filtres par ville, par âge, par type d'event.","T'ouvres la fiche : dates, lieu, tarif… et tu t'inscris direct.","Et si t'organises, tu publies ton event. C'est gratuit.","Ébok. Partout où ça joue. Rendez-vous sur ébok point f r."],
2: ["Tu cherches ton prochain camp, une détection ? Suis-moi, ça prend trente secondes.","Sur ébok point f r, tu tapes ce que tu cherches : détection, Bordeaux.","Les résultats tombent direct, sur la carte.","Là : Courtcuts Showcase. T'ouvres la fiche.","Toutes les infos : deux et trois janvier, à Talence, quatre-vingt-neuf euros, de U quinze à U vingt-et-un.","Tu l'enregistres pour pas la perdre.","Tu cliques sur S'inscrire : ta fiche joueur a déjà tout rempli. Âge, poste, taille, club.","Tu vérifies, tu envoies. L'orga valide, et tu suis tout dans Mes événements.","Le jour J, ton QR code est prêt.","Ton prochain event t'attend sur ébok point f r."],
3: ["T'organises des tournois, des camps, des détections ?","Fini le formulaire Google, le listing Excel, le flyer Canva, les groupes WhatsApp… et la gestion au bloc-notes.","Sur Ébok, tout est au même endroit. Et c'est gratuit.","Tu publies ton event en deux minutes : ta fiche orga remplit tes coordonnées et ta salle.","Tu crées ton formulaire d'inscription sur mesure : âge, poste, taille, autorisations.","Les inscriptions arrivent, tu valides en un clic.","Pour chaque joueur, t'as toutes ses infos, ses documents et son paiement.","Un message à tous tes inscrits ? C'est envoyé direct par mail.","Le jour J, tu pointes les présents au QR code.","Et t'exportes ta liste en Excel ou en PDF, quand tu veux.","Publie ton premier event sur ébok point f r. C'est gratuit."],
}
out = {}
for v, lines in TXT.items():
    f = f'analysis/voix/v{v}-brut.mp3'
    log = subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','silencedetect=noise=-34dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', log)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', log)]
    dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    pauses = [(s,e) for s,e in zip(st,en) if e < dur-0.05]
    speech_end = st[-1] if en and en[-1] >= dur-0.05 else dur
    w = [len(l) for l in lines]; tot = sum(w)
    # dynamique : chaque fin de phrase = une pause, ordre croissant, au plus proche de l'estimation
    est = []; acc = 0
    for x in w[:-1]: acc += x; est.append(acc/tot*speech_end)
    import itertools
    n = len(est); P = pauses; best=None
    # DP O(n*m^2) simple
    INF=1e9; m=len(P)
    dp=[[INF]*m for _ in range(n)]; bk=[[-1]*m for _ in range(n)]
    for j in range(m): dp[0][j]=abs((P[j][0]+P[j][1])/2-est[0])
    for i in range(1,n):
        for j in range(m):
            c=abs((P[j][0]+P[j][1])/2-est[i])
            for k in range(j):
                if dp[i-1][k]+c<dp[i][j]: dp[i][j]=dp[i-1][k]+c; bk[i][j]=k
    j=min(range(m),key=lambda j:dp[n-1][j]); ch=[j]
    for i in range(n-1,0,-1): j=bk[i][j]; ch.append(j)
    ch=ch[::-1]
    segs=[]; start=0.0
    for i,l in enumerate(lines):
        end = P[ch[i]][0] if i<n else speech_end
        segs.append({'start':round(start,2),'end':round(end,2)})
        if i<n: start = P[ch[i]][1]
    out[v]=segs
    print('v',v,[ (s['start'],s['end']) for s in segs], 'durée', round(dur,2))
json.dump(out, open('analysis/voix/segments.json','w'))
