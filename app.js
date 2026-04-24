// ==========================================
// 认知炼狱 Cognitive Purgatory - 终极系统内核
// ==========================================

// --- 1. 全局状态与成就系统 (耻辱墙) ---
window.isExamMode = false;
window.examQueue = [];
window.examScores =[];
window.currentExamType = '';

const Badges = {
    list: {
        'deserter': '🏃 临阵脱逃 (懦夫)',
        'blind': '🕶️ 盲人摸象 (瞎点陷阱)',
        'goldfish': '🐟 金鱼同款海马体 (极低记忆)',
        'sloth': '🐌 树懒附体 (极度缓慢)',
        'blackhole': '🕳️ 逻辑黑洞 (布尔零分)',
        'leek': '🥬 优质赛博韭菜 (思辨全错)',
        'split': '🧠 脑裂患者 (色彩剥离惨败)'
    },
    unlock: function(id) {
        let unlocked = JSON.parse(localStorage.getItem('cp_badges') || '[]');
        if(!unlocked.includes(id)) {
            unlocked.push(id);
            localStorage.setItem('cp_badges', JSON.stringify(unlocked));
            triggerSystemToast(`解锁终身耻辱印记: ${this.list[id]}`, true);
            this.render();
        }
    },
    render: function() {
        const container = document.getElementById('badges-container');
        if(!container) return;
        let unlocked = JSON.parse(localStorage.getItem('cp_badges') || '[]');
        container.innerHTML = '';
        for(let id in this.list) {
            const isUn = unlocked.includes(id);
            container.innerHTML += `<span style="padding:5px 10px; background:rgba(0,0,0,0.1); border-radius:5px; font-size:0.8rem; filter:grayscale(${isUn?0:1}); opacity:${isUn?1:0.3}; transition:0.3s; border:1px solid ${isUn?'var(--accent-color)':'transparent'}">${this.list[id]} ${isUn?'':'(未解锁)'}</span>`;
        }
    }
};

// --- 2. 基础神经枢纽 (Theme, Router, Ghost, AI) ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); initRouter(); initGhostSystem(); initAIWindow();
    initExamEngine(); Badges.render(); initDataCenter();
    // 挂载六大刑具
    initReflexGame(); initMemGame(); initFocusGame(); 
    initLogicGame(); initArgueGame(); initMultiGame();
    initStudyGame();
});

function initTheme() {
    const savedTheme = localStorage.getItem('cp_theme') || 'theme-1';
    document.body.setAttribute('data-theme', savedTheme);
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.onclick = (e) => {
            const theme = e.target.getAttribute('data-set');
            document.body.setAttribute('data-theme', theme);
            localStorage.setItem('cp_theme', theme);
            triggerSystemToast("更换滤镜也掩盖不了你大脑的贫瘠。");
        };
    });
}

function initRouter() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view-section');
    navBtns.forEach(btn => {
        btn.onclick = () => {
            if(window.isExamMode) { triggerSystemToast("大考中途禁止逃跑！"); return; }
            navBtns.forEach(b => b.classList.remove('active')); btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            views.forEach(v => {
                v.classList.remove('active');
                if(v.id === targetId) v.classList.add('active');
            });
        };
    });
}

function initGhostSystem() {
    const staticTaunts =["你平时就是这么浪费氧气的吗？", "发呆能提高智商的话，你现在已经是爱因斯坦了。", "别乱点了，你那可怜的脑细胞在哀嚎。"];
    document.addEventListener('click', (e) => {
        if(window.isExamMode) return;
        const isInteractive = e.target.closest('button, input, select, .game-card, .exam-card, .ai-hud, .arena-stage');
        if (!isInteractive && Math.random() <= 0.36) triggerSystemToast(staticTaunts[Math.floor(Math.random() * staticTaunts.length)]);
    });
}

function triggerSystemToast(message, force = false) {
    const container = document.getElementById('ghost-toast-container');
    const toast = document.createElement('div');
    toast.className = 'ghost-toast'; toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('toast-fade-out'); setTimeout(() => toast.remove(), 500); }, 3000);
}

function initAIWindow() {
    document.getElementById('ai-toggle-btn').onclick = () => document.getElementById('ai-chat-panel').classList.toggle('hidden');
    
    const btnFetch = document.getElementById('btn-fetch-models');
    const selectModel = document.getElementById('model-select');
    const inputUrl = document.getElementById('api-url');
    const inputKey = document.getElementById('api-key');
    
    // 初始化时恢复你之前存的烂配置
    inputUrl.value = localStorage.getItem('cp_api_url') || 'https://api.openai.com/v1';
    inputKey.value = localStorage.getItem('cp_api_key') || '';
    const savedModel = localStorage.getItem('cp_api_model');
    if(savedModel) {
        selectModel.innerHTML = `<option value="${savedModel}">${savedModel}</option>`;
        selectModel.disabled = false;
    }

    // 探测模型中枢
    if(btnFetch) btnFetch.onclick = async () => {
        const url = inputUrl.value.trim();
        const key = inputKey.value.trim();
        if(!key) { triggerSystemToast("你是打算用意念白嫖API吗？填Key！", true); return; }
        
        btnFetch.textContent = "探测中...";
        try {
            const res = await fetch(`${url}/models`, {
                headers: { 'Authorization': `Bearer ${key}` }
            });
            const data = await res.json();
            if(data.data && data.data.length > 0) {
                selectModel.innerHTML = '';
                // 把拉取到的模型塞进下拉框
                data.data.forEach(m => {
                    selectModel.innerHTML += `<option value="${m.id}">${m.id}</option>`;
                });
                selectModel.disabled = false;
                // 如果有之前存的，自动选中
                if(savedModel && data.data.find(m => m.id === savedModel)) selectModel.value = savedModel;
                triggerSystemToast(`成功探测到 ${data.data.length} 个神经元节点。`);
            } else {
                triggerSystemToast("节点空空如也，你买的不会是假代理吧？");
            }
        } catch(err) {
            triggerSystemToast("探测失败。检查你的野鸡代理地址或是网络配置。");
        }
        btnFetch.textContent = "探测模型";
    };

    // 锁定协议并保存
    document.getElementById('btn-save-api').onclick = () => {
        localStorage.setItem('cp_api_url', inputUrl.value.trim());
        localStorage.setItem('cp_api_key', inputKey.value.trim());
        if(!selectModel.disabled && selectModel.value) {
            localStorage.setItem('cp_api_model', selectModel.value);
        }
        triggerSystemToast("API 与模型锁定完毕。系统准备开始花你的钱了。");
    };

    // 手动聊天发送逻辑
    document.getElementById('send-chat').onclick = () => {
        const input = document.getElementById('chat-input');
        if(!input.value.trim()) return;
        document.getElementById('chat-history').innerHTML += `<div class="msg user">${input.value}</div>`;
        callGodAI(`玩家主动对系统说: ${input.value}`);
        input.value = '';
    };
}

async function callGodAI(context) {
    const url = localStorage.getItem('cp_api_url') || 'https://api.openai.com/v1';
    const key = localStorage.getItem('cp_api_key');
    // 读取你选中的模型，如果没选，保底用 gpt-3.5-turbo
    const model = localStorage.getItem('cp_api_model') || 'gpt-3.5-turbo'; 
    if (!key) { triggerSystemToast("穷鬼，你还没填 API Key。"); return; }

    const chatHistory = document.getElementById('chat-history');
    chatHistory.innerHTML += `<div class="msg ai" style="opacity:0.5">加载侮辱词汇中...</div>`;
    chatHistory.scrollTop = chatHistory.scrollHeight;

    const badges = JSON.parse(localStorage.getItem('cp_badges')||'[]');
    const systemPrompt = `你是一个客观、冷静且充满高级黑色幽默的 AI 评估系统。
请摒弃中二病和过度夸张的“神明”设定，像一个被迫加班、看着人类反复犯错而感到无奈的顶级毒舌考官一样，正常且专业地回答玩家问题或评价其测试表现。
你的回答需要有逻辑和实质内容，但在字里行间必须带着克制、优雅却直击痛点的讽刺与挖苦。

玩家当前状态/输入: [${context}]
玩家已解锁的耻辱成就: [${badges.join(', ')}]

【强制执行的输出规则】
你必须且只能返回纯粹的、合法的 JSON 对象，绝对不允许包裹在 \`\`\`json 等任何 Markdown 标记中！
结构如下:
{ 
  "reply": "你那兼顾解答与刻薄挖苦的正常文本回复",
  "action": "none", // 若需篡改网页改为 inject，若需改背景色改为 change_theme
  "action_target": "", // 若 inject 则填入 CSS 选择器 (如 #exam-ai-report)
  "action_content": "" // 若 inject 填入要篡改的文本，若 change_theme 填 theme-3 等
}`;

    try {
        const res = await fetch(`${url}/chat/completions`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({ model: model, messages:[{ role: "system", content: systemPrompt }] }) // <--- 这里改成了动态的 model 变量
        });
// ... 后面不动 ...
        const aiJson = JSON.parse((await res.json()).choices[0].message.content);
        chatHistory.lastChild.remove();
        chatHistory.innerHTML += `<div class="msg ai">${aiJson.reply}</div>`;
        if (aiJson.action === 'change_theme') document.body.setAttribute('data-theme', aiJson.action_content);
        if (aiJson.action === 'inject' && aiJson.action_target) document.querySelector(aiJson.action_target).textContent = aiJson.action_content;
    } catch (e) { chatHistory.lastChild.remove(); triggerSystemToast("AI节点断联，连网都连不好吗？"); }
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

// --- 3. 考试连战状态机 (大考引擎) ---
const EXAM_GAMES =['reflex', 'mem', 'focus', 'logic', 'argue', 'multi'];
function initExamEngine() {
    document.getElementById('btn-exam-mock').onclick = () => startExamMachine('mock');
    document.getElementById('btn-exam-small').onclick = () => startExamMachine('small');
    document.getElementById('btn-exam-big').onclick = () => startExamMachine('big');
}

function startExamMachine(type) {
    window.isExamMode = true; window.examScores =[]; window.currentExamType = type;
    if(type === 'mock') window.examQueue = [EXAM_GAMES[Math.floor(Math.random()*6)]];
    else if(type === 'small') window.examQueue = [...EXAM_GAMES].sort(()=>0.5-Math.random()).slice(0,2);
    else window.examQueue = [...EXAM_GAMES]; // 大考全上
    triggerSystemToast(`【${type}测试】已启动，关闭退路。`);
    runNextExamNode();
}

window.runNextExamNode = function() {
    if(window.examQueue.length === 0) {
        window.isExamMode = false;
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active'));
        document.getElementById('view-exam').classList.add('active');
        if(window.currentExamType === 'big') {
            triggerSystemToast("终极审判结束。绘制雷达图中...");
            document.getElementById('btn-run-exam').click(); // 自动生成报告
        } else {
            const avg = Math.round(window.examScores.reduce((a,b)=>a+b,0)/window.examScores.length);
            triggerSystemToast(`测验结束。平均分: ${avg}。像你这样的大脑结构真是医学奇迹。`);
        }
        return;
    }
    const nextGame = window.examQueue.shift();
    // 强制最高难度
    const diffSelect = document.getElementById(`diff-${nextGame}`);
    if(diffSelect) diffSelect.value = 'hard'; 
    document.getElementById(`btn-open-${nextGame}-game`).click();
};

function handleGameEnd(gameId, score100, isEscape) {
    if(isEscape) { Badges.unlock('deserter'); window.isExamMode = false; return; }
    if(window.isExamMode) {
        window.examScores.push(score100);
        const btnStart = document.getElementById(`btn-start-${gameId}`);
        btnStart.textContent = "进入下一项测验 ->";
        btnStart.onclick = window.runNextExamNode;
    } else {
        // 保存日常最高分
        const old = parseInt(localStorage.getItem(`cp_score_${gameId}`)||0);
        if(score100 > old) localStorage.setItem(`cp_score_${gameId}`, score100);
    }
}


// --- 4. 刑具库 (改造版) ---

// 4.1 反应力
function initReflexGame() {
    const arena = document.getElementById('game-arena'), btnOpen = document.getElementById('btn-open-reflex-game'), btnStart = document.getElementById('btn-start-game'), target = document.getElementById('target-block');
    let gd = { run:false, rds:10, cur:0, err:0, times:[], tid:null, trap:false, diff:'normal' };
    
    function startLogic() {
        btnStart.style.display='none'; gd = {run:true, rds:10, cur:0, err:0, times:[], tid:null, trap:false, diff:document.getElementById('diff-reflex').value};
        document.getElementById('game-stats').textContent = `反应: -- ms | 失误: 0`; next();
    }
    
    btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active')); arena.classList.remove('hidden-arena'); arena.classList.add('active');
        btnStart.textContent = "接受折磨"; btnStart.onclick = startLogic; document.getElementById('btn-exit-game').style.display = window.isExamMode?'none':'block';
    };
    document.getElementById('btn-exit-game').onclick = () => { arena.classList.add('hidden-arena'); document.getElementById('view-gym').classList.add('active'); handleGameEnd('reflex',0,true); };

    function next() {
        if(gd.cur >= gd.rds) { endGame(); return; }
        gd.cur++; target.classList.add('hidden');
        let wait = gd.diff==='easy'? (Math.random()*1500+1000) : (gd.diff==='hard'? Math.random()*1000+500 : Math.random()*1500+800);
        gd.tid = setTimeout(() => {
            gd.trap = Math.random() < (gd.diff==='hard'?0.35:(gd.diff==='easy'?0.1:0.2));
            target.className = gd.trap ? 'type-trap' : 'type-target';
            target.style.left = `${Math.max(0, Math.random()*(arena.clientWidth-160))}px`; target.style.top = `${Math.max(0, Math.random()*(arena.clientHeight-260)+100)}px`;
            target.classList.remove('hidden'); gd.show = Date.now();
            if(gd.trap) gd.tid = setTimeout(()=>{ target.classList.add('hidden'); next(); }, gd.diff==='hard'?600:800);
        }, wait);
    }
    target.onclick = (e) => {
        e.stopPropagation(); if(!gd.run || target.classList.contains('hidden')) return;
        clearTimeout(gd.tid); target.classList.add('hidden');
        if(gd.trap) { gd.err++; document.getElementById('game-stats').textContent = `失误: ${gd.err}`; gd.tid=setTimeout(next, 500); }
        else { gd.times.push(Date.now()-gd.show); next(); }
    };
    function endGame() {
        gd.run=false; clearTimeout(gd.tid); target.classList.add('hidden');
        const avg = gd.times.length>0 ? Math.round(gd.times.reduce((a,b)=>a+b,0)/gd.times.length) : 1000;
        if(gd.err >= 3) Badges.unlock('blind');
        document.getElementById('game-instruction').innerHTML = `平均反应: ${avg}ms<br>眼瞎次数: ${gd.err}`;
        btnStart.style.display='block';
        let finalScore = Math.max(0, 100 - (avg>300?(avg-300)/10:0) - (gd.err*15));
        handleGameEnd('reflex', finalScore, false);
    }
}

// 4.2 记忆力
function initMemGame() {
    const arena = document.getElementById('game-arena-memory'), btnOpen = document.getElementById('btn-open-mem-game'), btnStart = document.getElementById('btn-start-mem'), grid = document.getElementById('memory-grid');
    let seq=[], pSeq=[], lvl=1, spd=500;

    function startLogic() {
        btnStart.style.display='none'; grid.classList.remove('hidden'); seq=[]; lvl=1;
        let diff = document.getElementById('diff-mem').value; spd = diff==='easy'?800:(diff==='hard'?250:500); next();
    }

    btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active')); arena.classList.remove('hidden-arena'); arena.classList.add('active');
        btnStart.textContent = "接受洗脑"; btnStart.onclick = startLogic; document.getElementById('btn-exit-mem').style.display = window.isExamMode?'none':'block';
    };
    document.getElementById('btn-exit-mem').onclick = () => { arena.classList.add('hidden-arena'); document.getElementById('view-gym').classList.add('active'); handleGameEnd('mem',0,true); };

    function next() {
        pSeq=[]; document.getElementById('mem-stats').textContent = `层级: ${lvl}`; seq.push(Math.floor(Math.random()*9));
        grid.style.pointerEvents='none'; let i=0;
        const iv = setInterval(()=>{
            if(i>=seq.length){ clearInterval(iv); grid.style.pointerEvents='auto'; return; }
            const b=document.querySelector(`.mem-block[data-id="${seq[i]}"]`); b.classList.add('active'); setTimeout(()=>b.classList.remove('active'), spd/2); i++;
        }, spd);
    }
    document.querySelectorAll('.mem-block').forEach(b=>b.onclick=()=>{
        const id=parseInt(b.getAttribute('data-id')); b.classList.add('active'); setTimeout(()=>b.classList.remove('active'), 200); pSeq.push(id);
        if(pSeq[pSeq.length-1] !== seq[pSeq.length-1]) {
            b.classList.add('error'); setTimeout(()=>b.classList.remove('error'), 500); grid.classList.add('hidden');
            if(lvl <= 2) Badges.unlock('goldfish');
            document.getElementById('mem-instruction').innerHTML = `崩溃在第 ${lvl} 层。你的海马体连核桃都不如。`;
            btnStart.style.display='block';
            handleGameEnd('mem', Math.min(100, lvl*10), false);
        } else if(pSeq.length === seq.length) { lvl++; setTimeout(next, spd+200); }
    });
}

// 4.3 专注度
function initFocusGame() {
    const arena = document.getElementById('game-arena-focus'), btnOpen = document.getElementById('btn-open-focus-game'), btnStart = document.getElementById('btn-start-focus'), grid = document.getElementById('focus-grid');
    let cur=1, max=16, err=0, st=0, tid=null, run=false;

    function startLogic() {
        btnStart.style.display='none'; grid.classList.remove('hidden'); cur=1; err=0; run=true; st=Date.now();
        let diff = document.getElementById('diff-focus').value; let size = diff==='easy'?3:(diff==='hard'?5:4); max=size*size;
        grid.style.gridTemplateColumns=`repeat(${size}, 1fr)`;
        let arr = Array.from({length:max},(_,i)=>i+1).sort(()=>0.5-Math.random());
        grid.innerHTML=''; arr.forEach(n=>{
            let el=document.createElement('div'); el.className='focus-block'; el.textContent=n;
            el.onclick=()=>{ if(!run)return; if(n===cur){el.classList.add('found'); cur++; if(cur>max)end();} else {err++; el.classList.add('error-shake'); setTimeout(()=>el.classList.remove('error-shake'),300);} };
            grid.appendChild(el);
        });
        tid = setInterval(()=>{ if(run) document.getElementById('focus-stats').textContent = `耗时: ${((Date.now()-st+err*1000)/1000).toFixed(1)}s`; }, 100);
    }

    btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active')); arena.classList.remove('hidden-arena'); arena.classList.add('active');
        btnStart.textContent = "凝视深渊"; btnStart.onclick = startLogic; document.getElementById('btn-exit-focus').style.display = window.isExamMode?'none':'block';
    };
    document.getElementById('btn-exit-focus').onclick = () => { run=false; clearInterval(tid); arena.classList.add('hidden-arena'); document.getElementById('view-gym').classList.add('active'); handleGameEnd('focus',0,true); };

    function end() {
        run=false; clearInterval(tid); grid.classList.add('hidden');
        let sec = (Date.now()-st+err*1000)/1000;
        if(max===25 && sec>30) Badges.unlock('sloth');
        document.getElementById('focus-instruction').innerHTML = `耗时(含罚时): ${sec.toFixed(2)}s | 错次: ${err}`;
        btnStart.style.display='block';
        let base = max===9?20:(max===16?40:70); let score = Math.max(0, 100 - (sec - base/2)*2);
        handleGameEnd('focus', score, false);
    }
}

// 4.4 逻辑力
function initLogicGame() {
    const arena = document.getElementById('game-arena-logic'), btnOpen = document.getElementById('btn-open-logic-game'), btnStart = document.getElementById('btn-start-logic');
    let sc=0, hp=3, run=false, rObj, rRule, tid, tLeft=3000;

    function startLogic() {
        btnStart.style.display='none'; document.getElementById('logic-gameplay').classList.remove('hidden');
        sc=0; hp=3; run=true; next();
    }
    btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active')); arena.classList.remove('hidden-arena'); arena.classList.add('active');
        btnStart.textContent = "开始审判"; btnStart.onclick = startLogic; document.getElementById('btn-exit-logic').style.display = window.isExamMode?'none':'block';
    };
    document.getElementById('btn-exit-logic').onclick = () => { run=false; clearInterval(tid); arena.classList.add('hidden-arena'); document.getElementById('view-gym').classList.add('active'); handleGameEnd('logic',0,true); };

    const cls=[{n:'红色',c:'color-red'},{n:'蓝色',c:'color-blue'}], shp=[{n:'圆形',c:'shape-circle'},{n:'方形',c:'shape-square'}];
    function next() {
        if(!run)return; clearInterval(tid); let diff=document.getElementById('diff-logic').value;
        document.getElementById('logic-stats').textContent = `得分:${sc} | 存活:${'❤️'.repeat(hp)}`;
        rObj = {c:cls[Math.floor(Math.random()*2)], s:shp[Math.floor(Math.random()*2)], num:Math.floor(Math.random()*9)+1}; rObj.ev = rObj.num%2===0;
        let p=[{t:rObj.c.n, f:o=>o.c.n===rObj.c.n}, {t:rObj.s.n, f:o=>o.s.n===rObj.s.n}, {t:'偶数', f:o=>o.ev}];
        if(diff==='easy') { let l=p[Math.floor(Math.random()*3)]; rRule = {t:`是 ${l.t}`, f:o=>l.f(o)}; }
        else { 
            let l1=p.splice(Math.floor(Math.random()*3),1)[0], l2=p[Math.floor(Math.random()*2)]; 
            let op = Math.random()>0.5?'AND':'OR', n1=diff==='hard'&&Math.random()>0.5?'不是 ':'', n2=diff==='hard'&&Math.random()>0.5?'不是 ':'';
            rRule = { t:`(${n1}${l1.t}) ${op==='AND'?'且':'或'} (${n2}${l2.t})`, f:o=>{ let r1=n1?!l1.f(o):l1.f(o), r2=n2?!l2.f(o):l2.f(o); return op==='AND'?(r1&&r2):(r1||r2); } };
        }
        document.getElementById('logic-rule').textContent = rRule.t;
        let box = document.getElementById('logic-object'); box.className=''; box.classList.add(rObj.c.c, rObj.s.c); box.textContent=rObj.num;
        tLeft = diff==='hard'?Math.max(1000, 3000-sc*100) : 3000; let st=Date.now();
        tid=setInterval(()=>{
            let t=tLeft-(Date.now()-st); document.getElementById('logic-timer-fill').style.width=`${Math.max(0,(t/tLeft)*100)}%`;
            if(t<=0){ clearInterval(tid); err(); }
        },30);
    }
    function err(){ hp--; if(hp<=0)end(); else { clearInterval(tid); setTimeout(next,500); } }
    function end() {
        run=false; clearInterval(tid); document.getElementById('logic-gameplay').classList.add('hidden');
        if(sc === 0) Badges.unlock('blackhole');
        document.getElementById('logic-instruction').innerHTML = `逻辑崩盘。<br>得分: ${sc}`;
        btnStart.style.display='block'; handleGameEnd('logic', Math.min(100, sc*6), false);
    }
    document.getElementById('btn-logic-true').onclick=()=>{if(run)rRule.f(rObj)?(sc++,next()):err()};
    document.getElementById('btn-logic-false').onclick=()=>{if(run)!rRule.f(rObj)?(sc++,next()):err()};
}

// 4.5 思辨力
function initArgueGame() {
    const arena = document.getElementById('game-arena-argue'), btnOpen = document.getElementById('btn-open-argue-game'), btnStart = document.getElementById('btn-start-argue');
    const fal =[{s:"你连房间都打扫不干净，凭什么谈经济？",a:"人身攻击",w:["滑坡","稻草人"]},{s:"不补课就考不上大学只能扫街！",a:"滑坡谬误",w:["权威","偷换概念"]},{s:"这可是500万粉大V说的",a:"诉诸权威",w:["两难","幸存者"]}];
    let q=0, sc=0, run=false, tid, tLeft=10000;

    function startLogic() {
        btnStart.style.display='none'; document.getElementById('argue-gameplay').classList.remove('hidden');
        q=0; sc=0; run=true; fal.sort(()=>0.5-Math.random()); next();
    }
    btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active')); arena.classList.remove('hidden-arena'); arena.classList.add('active');
        btnStart.textContent = "接受降智打击"; btnStart.onclick = startLogic; document.getElementById('btn-exit-argue').style.display = window.isExamMode?'none':'block';
    };
    document.getElementById('btn-exit-argue').onclick = () => { run=false; clearInterval(tid); arena.classList.add('hidden-arena'); document.getElementById('view-gym').classList.add('active'); handleGameEnd('argue',0,true); };

    function next() {
        if(q>=3 || !run){ end(); return; }
        clearInterval(tid); document.getElementById('argue-stats').textContent = `进度: ${q+1}/3`;
        document.getElementById('argue-statement').textContent = `"${fal[q].s}"`;
        let ob=document.getElementById('argue-options'); ob.innerHTML='';
        let opts=[fal[q].a, ...fal[q].w].sort(()=>0.5-Math.random());
        opts.forEach(o=>{ let b=document.createElement('button'); b.className='action-btn'; b.textContent=o; b.onclick=()=>{if(run) o===fal[q].a?(sc+=33,q++,next()):(triggerSystemToast("脑子呢？"),q++,next())}; ob.appendChild(b); });
        let diff=document.getElementById('diff-argue').value; tLeft = diff==='easy'?15000:(diff==='hard'?6000:10000); let st=Date.now();
        tid=setInterval(()=>{ let t=tLeft-(Date.now()-st); document.getElementById('argue-timer-fill').style.width=`${Math.max(0,(t/tLeft)*100)}%`; if(t<=0){clearInterval(tid);q++;next();} }, 50);
    }
    function end() {
        run=false; clearInterval(tid); document.getElementById('argue-gameplay').classList.add('hidden');
        if(sc <= 33) Badges.unlock('leek');
        document.getElementById('argue-instruction').innerHTML = `对线结束。得分: ${sc}`;
        btnStart.style.display='block'; handleGameEnd('argue', sc, false);
    }
}

// 4.6 多线处理
function initMultiGame() {
    const arena = document.getElementById('game-arena-multi'), btnOpen = document.getElementById('btn-open-multi-game'), btnStart = document.getElementById('btn-start-multi');
    const clr=[{n:'红',h:'#d9534f'},{n:'绿',h:'#5cb85c'},{n:'蓝',h:'#5bc0de'}];
    let sc=0, hp=3, run=false, tid, tLeft=2000;

    function startLogic() {
        btnStart.style.display='none'; document.getElementById('multi-gameplay').classList.remove('hidden');
        sc=0; hp=3; run=true; next();
    }
    btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v=>v.classList.remove('active')); arena.classList.remove('hidden-arena'); arena.classList.add('active');
        btnStart.textContent = "撕裂左右脑"; btnStart.onclick = startLogic; document.getElementById('btn-exit-multi').style.display = window.isExamMode?'none':'block';
    };
    document.getElementById('btn-exit-multi').onclick = () => { run=false; clearInterval(tid); arena.classList.add('hidden-arena'); document.getElementById('view-gym').classList.add('active'); handleGameEnd('multi',0,true); };

    function next() {
        if(!run)return; clearInterval(tid); document.getElementById('multi-stats').textContent = `得分:${sc} | 存活:${'❤️'.repeat(hp)}`;
        let tC=clr[Math.floor(Math.random()*3)], cC=clr[Math.floor(Math.random()*3)];
        let diff=document.getElementById('diff-multi').value; if(diff==='hard'&&Math.random()>0.2) while(cC.n===tC.n) cC=clr[Math.floor(Math.random()*3)];
        let wb=document.getElementById('multi-word'); wb.textContent=tC.n; wb.style.color=cC.h;
        let ob=document.getElementById('multi-options'); ob.innerHTML='';
        clr.sort(()=>0.5-Math.random()).forEach(c=>{ let b=document.createElement('button'); b.className='action-btn'; b.textContent=c.n; b.onclick=()=>{if(run)c.n===cC.n?(sc++,next()):err()}; ob.appendChild(b); });
        tLeft = diff==='hard'?Math.max(600,1500-sc*50) : 2000; let st=Date.now();
        tid=setInterval(()=>{ let t=tLeft-(Date.now()-st); document.getElementById('multi-timer-fill').style.width=`${Math.max(0,(t/tLeft)*100)}%`; if(t<=0){clearInterval(tid);err();} },30);
    }
    function err(){ hp--; if(hp<=0)end(); else { clearInterval(tid); setTimeout(next,300); } }
    function end() {
        run=false; clearInterval(tid); document.getElementById('multi-gameplay').classList.add('hidden');
        if(sc < 5) Badges.unlock('split');
        document.getElementById('multi-instruction').innerHTML = `脑裂结束。得分: ${sc}`;
        btnStart.style.display='block'; handleGameEnd('multi', Math.min(100, sc*5), false);
    }
}

// --- 5. 终极审判庭 (雷达生成) ---
document.getElementById('btn-run-exam').onclick = () => {
    // 读取历史最高分进行绘图
    let finalScores = window.isExamMode && window.examScores.length === 6 
        ? window.examScores 
        : ['reflex','mem','focus','logic','argue','multi'].map(id => parseInt(localStorage.getItem(`cp_score_${id}`)||10));
    
    const cvs = document.getElementById('radar-canvas'); if(!cvs) return;
    const ctx = cvs.getContext('2d'), cx = 150, cy = 150, r = 100, ang =['反应','记忆','专注','逻辑','思辨','多线'].map((_,i)=>i*Math.PI/3 - Math.PI/2);
    ctx.clearRect(0,0,300,300); ctx.strokeStyle = 'rgba(150,150,150,0.3)';
    for(let j=1; j<=5; j++) { ctx.beginPath(); for(let i=0; i<6; i++) { let x=cx+r*(j/5)*Math.cos(ang[i]), y=cy+r*(j/5)*Math.sin(ang[i]); i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); } ctx.closePath(); ctx.stroke(); }
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-main').trim() || '#fff'; ctx.font='12px sans-serif'; ctx.textAlign='center';['反应','记忆','专注','逻辑','思辨','多线'].forEach((lb,i) => ctx.fillText(lb, cx+(r+25)*Math.cos(ang[i]), cy+(r+25)*Math.sin(ang[i])+5));
    
    ctx.beginPath(); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent-color').trim() || '#f00'; ctx.lineWidth = 2;
    for(let i=0; i<6; i++) { let v=(finalScores[i]||10)/100, x=cx+r*v*Math.cos(ang[i]), y=cy+r*v*Math.sin(ang[i]); i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    
    const rep = document.getElementById('exam-ai-report');
    rep.innerHTML = `正在呼叫系统 AI 进行刻薄诊断...<br>雷达参数: [${finalScores.join(', ')}]`;
    callGodAI(`玩家六项全维数据为: [${finalScores.join(', ')}]。根据他的短板，生成一段极其刻薄、毒舌的100字综合评价。并返回一段能篡改DOM的JSON，把他的雷达参数嘲讽贴在 #exam-ai-report 上。`);
};

// --- 6. 数据中心 ---
function initDataCenter() {
    document.getElementById('btn-export-data').onclick = () => {
        let a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(localStorage)], {type:"application/json"})); a.download=`CP_Backup_${Date.now()}.json`; a.click();
    };
    document.getElementById('btn-import-trigger').onclick = () => document.getElementById('file-import').click();
    document.getElementById('file-import').onchange = (e) => {
        let r=new FileReader(); r.onload=(ev)=>{ try{let d=JSON.parse(ev.target.result); Object.keys(d).forEach(k=>localStorage.setItem(k,d[k])); triggerSystemToast("记忆注入成功"); setTimeout(()=>location.reload(),1000);}catch(err){} }; r.readAsText(e.target.files[0]);
    };
}

// --- 14. 认知防弹衣 (知识库与无压测验) ---
function initStudyGame() {
    const btnOpen = document.getElementById('btn-open-study-game');
    const arena = document.getElementById('game-arena-study');
    
    // UI 元素
    const btnLearn = document.getElementById('btn-mode-learn');
    const btnTest = document.getElementById('btn-mode-test');
    const uiLearn = document.getElementById('study-learn-ui');
    const uiTest = document.getElementById('study-test-ui');
    const statText = document.getElementById('study-stats');
    
    // 毒舌知识库数据库
    const knowledgeBase =[
        {
            title: "幸存者偏差 (Survivorship Bias)",
            desc: "你只看到成功学大师开保时捷，却没看到千万个破产的倒霉蛋在天桥底下要饭。死人是不会说话的，所以你觉得活着的人说的全是真理。别以为你喝了同一碗鸡汤就能飞天。",
            q: "二战时军方决定给返航战机上弹孔最多的地方加装装甲。这是犯了什么错？",
            opts:["幸存者偏差", "稻草人谬误", "达克效应"],
            ans: 0,
            feedback: "因为被打中致命部位的飞机根本没飞回来！蠢货！"
        },
        {
            title: "稻草人谬误 (Straw Man Fallacy)",
            desc: "别人说“今天有点热”，你大喊“所以你想让地球爆炸吗？！”——自己扎个极其极端的丑陋草人狠狠痛打，借此宣布自己赢得了辩论。键盘侠和网络喷子的必备被动技能。",
            q: "A:'我觉得应该适当减少熬夜'。 B:'难道你想让我们每天睡20个小时变成猪吗？' B犯了什么谬误？",
            opts:["滑坡谬误", "稻草人谬误", "非黑即白"],
            ans: 1,
            feedback: "B把A的话扭曲成了一个极端的靶子来攻击，典型的扎小人。"
        },
        {
            title: "达克效应 (Dunning-Kruger Effect)",
            desc: "越蠢的人越自信。比如你刚写了两行 HTML 就觉得自己能开发出颠覆人类文明的系统。无知带来的迷之底气，往往比防弹衣还厚。",
            q: "某人看了5分钟百度百科，就敢在医院大厅指点老专家怎么做手术。这属于？",
            opts:["达克效应", "诉诸权威", "沉没成本"],
            ans: 0,
            feedback: "无知者无畏。知识越少，越觉得自己全知全能。"
        },
        {
            title: "滑坡谬误 (Slippery Slope)",
            desc: "“如果你今天不吃这口青菜，明天就会营养不良，后天就会进ICU，下周家属就得吃席。”——把微小的起因无限推演、夸大到毁灭性后果。你妈逼你穿秋裤时最爱用的逻辑。",
            q: "“今天你敢迟到1分钟，明天你就敢杀人放火！” 属于什么谬误？",
            opts:["诉诸人身", "幸存者偏差", "滑坡谬误"],
            ans: 2,
            feedback: "把迟到直接滑坡推演到杀人放火，这坡太陡，你脑子滑出去了吧。"
        },
        {
            title: "诉诸人身 (Ad Hominem)",
            desc: "讲道理讲不过了，就开始查对方成分、进行人身攻击。“你连个对象都没有，懂个屁的量子力学？”——虽然逻辑上毫无关联，但确实能对单身狗造成真实伤害。",
            q: "“你个小学都没毕业的文盲，提出来的经济政策肯定是一坨屎。” 犯了什么错？",
            opts: ["诉诸人身", "循环论证", "幸存者偏差"],
            ans: 0,
            feedback: "用对方的学历（人身特质）去攻击他观点的逻辑性。虽然他可能真的是个文盲。"
        }
    ];

    let currentMode = 'learn'; // 'learn' 或 'test'
    let learnIdx = 0;
    let testQueue =[];
    let currentTestIdx = 0;

    // --- 打开与退出 ---
    if(btnOpen) btnOpen.onclick = () => {
        document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
        arena.classList.remove('hidden-arena'); arena.classList.add('active');
        switchMode('learn');
    };
    document.getElementById('btn-exit-study').onclick = () => {
        arena.classList.add('hidden-arena'); arena.classList.remove('active');
        document.getElementById('view-gym').classList.add('active');
    };

    // --- 模式切换 ---
    function switchMode(mode) {
        currentMode = mode;
        if(mode === 'learn') {
            btnLearn.classList.add('primary'); btnLearn.style.background = 'var(--accent-color)'; btnLearn.style.color = 'var(--bg-color)';
            btnTest.classList.remove('primary'); btnTest.style.background = 'transparent'; btnTest.style.color = 'var(--accent-color)';
            uiLearn.classList.remove('hidden'); uiTest.classList.add('hidden');
            statText.textContent = "当前模式: 被动灌输 (学习)";
            learnIdx = 0; renderLearn();
        } else {
            btnTest.classList.add('primary'); btnTest.style.background = 'var(--accent-color)'; btnTest.style.color = 'var(--bg-color)';
            btnLearn.classList.remove('primary'); btnLearn.style.background = 'transparent'; btnLearn.style.color = 'var(--accent-color)';
            uiTest.classList.remove('hidden'); uiLearn.classList.add('hidden');
            statText.textContent = "当前模式: 活体小测 (无倒计时)";
            startTest();
        }
    }
    btnLearn.onclick = () => switchMode('learn');
    btnTest.onclick = () => switchMode('test');

    // --- 学习模式逻辑 ---
    function renderLearn() {
        const data = knowledgeBase[learnIdx];
        document.getElementById('study-title').textContent = data.title;
        document.getElementById('study-desc').innerHTML = data.desc;
        
        document.getElementById('btn-study-prev').style.visibility = learnIdx > 0 ? 'visible' : 'hidden';
        document.getElementById('btn-study-next').style.visibility = learnIdx < knowledgeBase.length - 1 ? 'visible' : 'hidden';
    }
    document.getElementById('btn-study-prev').onclick = () => { if(learnIdx > 0) { learnIdx--; renderLearn(); }};
    document.getElementById('btn-study-next').onclick = () => { if(learnIdx < knowledgeBase.length - 1) { learnIdx++; renderLearn(); }};

    // --- 测验模式逻辑 ---
    function startTest() {
        testQueue = [...knowledgeBase].sort(() => 0.5 - Math.random()); // 打乱题目
        currentTestIdx = 0;
        renderTestQ();
    }

    function renderTestQ() {
        if(currentTestIdx >= testQueue.length) {
            document.getElementById('study-question').textContent = "测验结束。如果你这都不能全对，建议回炉重造。";
            document.getElementById('study-options').innerHTML = '';
            document.getElementById('study-feedback').textContent = '';
            document.getElementById('btn-study-next-q').classList.remove('hidden');
            document.getElementById('btn-study-next-q').textContent = "重新测验";
            document.getElementById('btn-study-next-q').onclick = startTest;
            return;
        }

        const data = testQueue[currentTestIdx];
        document.getElementById('study-question').textContent = `${currentTestIdx + 1}. ${data.q}`;
        document.getElementById('study-feedback').textContent = '';
        document.getElementById('study-feedback').style.color = 'inherit';
        document.getElementById('btn-study-next-q').classList.add('hidden');

        const optContainer = document.getElementById('study-options');
        optContainer.innerHTML = '';
        
        data.opts.forEach((optText, index) => {
            const btn = document.createElement('button');
            btn.className = 'action-btn';
            btn.textContent = optText;
            btn.onclick = () => handleTestAnswer(index === data.ans, data.feedback, optContainer);
            optContainer.appendChild(btn);
        });
    }

    function handleTestAnswer(isCorrect, feedback, container) {
        // 锁定按钮
        Array.from(container.children).forEach(b => b.style.pointerEvents = 'none');
        
        const fbBox = document.getElementById('study-feedback');
        if(isCorrect) {
            fbBox.textContent = "✅ 勉强算你带了脑子。" + feedback;
            fbBox.style.color = "var(--accent-color)";
        } else {
            fbBox.textContent = "❌ 蠢不可及！" + feedback;
            fbBox.style.color = "#d9534f";
        }

        const nextBtn = document.getElementById('btn-study-next-q');
        nextBtn.classList.remove('hidden');
        nextBtn.textContent = "下一题";
        nextBtn.onclick = () => { currentTestIdx++; renderTestQ(); };
    }
}