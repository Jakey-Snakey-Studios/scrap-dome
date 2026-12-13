#!/bin/bash
# joins the parts into ../index.html
cd "$(dirname "$0")"
python3 - <<'P'
p1=open('p1.html').read().replace('/*FONTS*/',open('fonts.css').read())
js=''.join(open(f).read()+'\n' for f in ['a_core.js','q_lod.js','b_world.js','c_cars.js','d_fx.js','s_cockpit.js','r_meshy.js','h_v8.js','j_wpn.js','i_city.js','k_shops.js','l_jobs.js','m_world.js','n_daily.js','o_troph.js','p_story.js','t_smash.js','e_game.js','f_ui.js','g_loop.js'])
vox=open('voxi.txt').read().strip().replace('const VOXI=','')
js=js.replace('/*VOXI*/{}',vox)
js=js.replace('/*FXI*/{}',open('sfx.json').read())
import hashlib
v=hashlib.md5(open('../w3.js','rb').read()).hexdigest()[:8]
js=js.replace("import './w3.js';","import './w3.js?v="+v+"';")
open('../index.html','w').write(p1+js+'</script>\n<script>\n'+open('jss_ctl.js').read()+'</script>\n'+open('jss_back.html').read()+'</body>\n</html>\n')
open('/tmp/sd_mod.mjs','w').write(js)
P
