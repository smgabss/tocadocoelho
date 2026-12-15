/**
 * JS UI Layer
 * Criação da interface DOM, injetando no `#app`
 */

const playerNames = {
    'O Revoltado': 'Oliver (Sol)',
    'A Angustiada': 'Nemes1s (Lua)',
    'A Sanguessuga': 'Eliza (Sam)',
    'O Pilantra': 'Kenan (Gab)',
    'A Oráculo': 'Echo (Mari)'
};

const UI = {
    container: null,
    _dropdownCloserBound: false,
    
    mount: () => {
        UI.container = document.getElementById('app');
        if (!UI._dropdownCloserBound) {
            UI._dropdownCloserBound = true;
            document.addEventListener('click', (e) => {
                if (!document.getElementById('custom-owner-select')?.contains(e.target)) {
                    document.getElementById('v-owner-list')?.classList.add('hidden');
                }
                if (!document.getElementById('custom-vinc-owner')?.contains(e.target)) {
                    document.getElementById('vinc-owner-list')?.classList.add('hidden');
                }
                if (!document.getElementById('custom-vinc-target')?.contains(e.target)) {
                    document.getElementById('vinc-target-list')?.classList.add('hidden');
                }
            });
        }
    },

    setTheme: (themeClass) => {
        document.body.className = `font-sans antialiased ${themeClass}`;
    },

    setTitle: (pageTitle) => {
        document.title = pageTitle ? `${pageTitle} - Toca do Coelho` : 'Toca do Coelho';
    },

    escapeHtml: (str) => {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    htmlToElement: (html) => {
        const template = document.createElement('template');
        html = html.trim();
        template.innerHTML = html;
        return template.content.firstChild;
    },

    clear: () => {
        if(UI.container) UI.container.innerHTML = '';
    },

    getRelacaoBonusText: (pontos, relacao) => {
        const p = parseInt(pontos, 10) || 0;
        if (p <= 0) return '0 pontos (Sem bônus ativo)';
        if (relacao === 'negativa') {
            const map = {
                1: '1 ponto negativo: +1D6 ou +5 de dano contra o alvo (1x por interlúdio)',
                2: '2 pontos negativos: +1D10 ou +10 de dano contra o alvo (1x por interlúdio)',
                3: '3 pontos negativos: +1D12 ou +20 de dano contra o alvo (1x por interlúdio)'
            };
            return map[p] || '';
        }
        const map = {
            1: '1 ponto positivo: +1D6 em testes envolvendo a pessoa (1x por interlúdio)',
            2: '2 pontos positivos: +1D10 em testes envolvendo a pessoa (1x por interlúdio)',
            3: '3 pontos positivos: +2D12 em testes envolvendo a pessoa (1x por interlúdio)'
        };
        return map[p] || '';
    },

    renderCircularAvatar: (url, name, sizeClass = 'w-14 h-14', borderClass = 'border-white/30', textClass = 'text-lg') => {
        const safeName = UI.escapeHtml(name || '?');
        const initial = UI.escapeHtml((name || '?').trim().charAt(0).toUpperCase());
        const safeUrl = UI.escapeHtml(url || '');
        if (safeUrl) {
            return `
                <div class="${sizeClass} rounded-full overflow-hidden flex-shrink-0 border-2 ${borderClass} bg-black/70 relative flex items-center justify-center shadow-lg">
                    <img src="${safeUrl}" alt="${safeName}" class="w-full h-full object-cover"
                        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div style="display:none;" class="w-full h-full items-center justify-center bg-white/5 text-white/60 font-title ${textClass}">${initial}</div>
                </div>
            `;
        }
        return `
            <div class="${sizeClass} rounded-full overflow-hidden flex-shrink-0 border-2 ${borderClass} bg-white/5 flex items-center justify-center shadow-lg">
                <span class="text-white/60 font-title ${textClass}">${initial}</span>
            </div>
        `;
    },

    renderDots: (pontos, relacao, editable, extraAttrs = '') => {
        const p = Math.max(0, Math.min(3, parseInt(pontos, 10) || 0));
        const isNeg = relacao === 'negativa';
        const filledClass = isNeg ? 'dot-negative-filled' : 'dot-positive-filled';
        const bonusTooltip = UI.escapeHtml(UI.getRelacaoBonusText(p, relacao));

        return [1, 2, 3].map(i => {
            const isFilled = i <= p;
            const dotClass = isFilled ? filledClass : 'dot-empty';
            if (editable) {
                return `<button type="button" class="dot-btn ${dotClass} hover:scale-125 cursor-pointer btn-dot-action" data-dot="${i}" ${extraAttrs} title="${bonusTooltip} — Clique para definir ${i} ponto(s) (clique na última preenchida para diminuir)"></button>`;
            }
            return `<span class="dot-btn ${dotClass} inline-block cursor-default" title="${bonusTooltip}"></span>`;
        }).join('');
    },

    compressImageFile: (file, maxSize = 280) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
            reader.onload = (ev) => {
                const img = new Image();
                img.onerror = () => reject(new Error('Arquivo não é uma imagem válida.'));
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let w = img.width;
                    let h = img.height;
                    if (w > h && w > maxSize) {
                        h = Math.round((h * maxSize) / w);
                        w = maxSize;
                    } else if (h >= w && h > maxSize) {
                        w = Math.round((w * maxSize) / h);
                        h = maxSize;
                    }
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL('image/webp', 0.82));
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    },

    renderLoading: (msg = "Carregando...") => {
        UI.clear();
        const html = `
            <div class="flex flex-col items-center justify-center flex-1 h-full min-h-[60vh] animate-pulse">
                <img src="./rock2.png" alt="Loading" class="w-16 h-16 drop-shadow-md mb-4 opacity-50">
                <h1 class="text-3xl tracking-widest text-white/50 uppercase">Toca do Coelho</h1>
                <p class="text-white/30 mt-2">${UI.escapeHtml(msg)}</p>
            </div>
        `;
        UI.container.appendChild(UI.htmlToElement(html));
    },

    renderLogin: (onSubmit) => {
        UI.setTitle('Entrar');
        UI.clear();
        const html = `
            <div class="flex-1 flex flex-col items-center justify-center py-12 px-4 animate-fade-in">
                <div class="text-center mb-8 flex flex-col items-center justify-center">
                    <img src="./rock2.png" alt="Toca do Coelho Logo" class="w-16 h-16 drop-shadow-2xl mb-4 pointer-events-none">
                    <h1 class="text-4xl md:text-5xl tracking-widest text-white uppercase" style="text-shadow: 0 0 20px rgba(255,255,255,0.2);">Toca do Coelho</h1>
                </div>
                <div class="card w-full max-w-sm">
                    <h2 class="text-2xl text-center mb-8 uppercase tracking-wider text-white">Entrar na Toca</h2>
                    <form id="login-form" class="space-y-6">
                        <div>
                            <label class="block text-sm font-medium mb-2 text-white/60">Codinome</label>
                            <input type="text" id="codinome" name="username" autocomplete="username" class="input-field" placeholder="Seu codinome" required>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-2 text-white/60">Senha</label>
                            <input type="password" id="senha" name="password" autocomplete="current-password" class="input-field" placeholder="Sua senha secreta" required>
                        </div>
                        <button type="submit" class="w-full btn-primary font-bold uppercase tracking-wider rounded-lg px-4 py-3 transition-all">Acessar</button>
                    </form>
                </div>
            </div>
        `;
        const el = UI.htmlToElement(html);
        UI.container.appendChild(el);

        const form = document.getElementById('login-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            onSubmit(document.getElementById('codinome').value.trim(), document.getElementById('senha').value.trim());
        });
    },

    renderPlayerDashboard: (user, vantagens, vinculos = [], jogadores = [], actions) => {
        UI.setTitle(actions.isMasterView ? `Visão: ${user.codinome}` : user.codinome);
        UI.clear();
        const temSaldo = (custo) => (user.pontosDeSangue || 0) >= (custo || 0);
        const vantagensFeitas = user.vantagens || [];

        // Pontos de Relação (o que o jogador pensa de outros)
        const pontosDeRelacao = vinculos
            .filter(v => v.ownerId === user.id && (v.direcao || 'dado') === 'dado')
            .map(v => {
                const target = v.tipo === 'jogador' && v.targetUserId
                    ? jogadores.find(j => j.id === v.targetUserId)
                    : null;
                return {
                    ...v,
                    displayName: v.nome || target?.codinome || 'Desconhecido',
                    displayImg: v.imagemUrl || target?.imagemUrl || ''
                };
            });

        // Vínculos Conquistados (o que outros pensam do jogador - diretos 'recebido' + espelhados de outros jogadores)
        const explicitRecebidos = vinculos
            .filter(v => v.ownerId === user.id && v.direcao === 'recebido')
            .map(v => {
                const src = v.tipo === 'jogador' && v.targetUserId
                    ? jogadores.find(j => j.id === v.targetUserId)
                    : null;
                return {
                    ...v,
                    displayName: v.nome || src?.codinome || 'Desconhecido',
                    displayImg: v.imagemUrl || src?.imagemUrl || ''
                };
            });

        const explicitTargetIds = new Set(
            explicitRecebidos.filter(v => v.targetUserId).map(v => v.targetUserId)
        );

        const mirroredRecebidos = vinculos
            .filter(v =>
                v.targetUserId === user.id &&
                (v.direcao || 'dado') === 'dado' &&
                v.ownerId !== user.id &&
                !explicitTargetIds.has(v.ownerId)
            )
            .map(v => {
                const fromPlayer = jogadores.find(j => j.id === v.ownerId);
                return {
                    ...v,
                    displayName: fromPlayer ? fromPlayer.codinome : 'Jogador',
                    displayImg: fromPlayer?.imagemUrl || ''
                };
            });

        const vinculosConquistados = [...explicitRecebidos, ...mirroredRecebidos];

        const renderBondItem = (v, editable) => {
            const p = parseInt(v.pontos, 10) || 0;
            const isNeg = v.relacao === 'negativa';
            const isUsado = Boolean(v.usadoInterludio);
            const ringColor = p === 0
                ? 'border-white/30'
                : (isNeg ? 'border-red-400/80 shadow-[0_0_12px_rgba(239,68,68,0.35)]' : 'border-sky-400/80 shadow-[0_0_12px_rgba(56,189,248,0.35)]');

            return `
                <div class="flex items-center gap-3.5 group">
                    ${UI.renderCircularAvatar(v.displayImg, v.displayName, 'w-14 h-14', ringColor, 'text-lg')}
                    <div class="min-w-0 flex-1">
                        <h3 class="text-lg md:text-xl uppercase tracking-wide text-white leading-tight truncate">${UI.escapeHtml(v.displayName)}</h3>
                        <div class="flex items-center flex-wrap gap-1.5 mt-1.5">
                            <div class="flex items-center gap-1.5 ${isUsado && p > 0 ? 'opacity-45' : ''}">
                                ${UI.renderDots(p, v.relacao, editable, `data-vid="${v.id}" data-pontos="${p}"`)}
                            </div>
                            ${editable ? `
                                <button type="button"
                                    class="btn-player-toggle-relacao ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${isNeg
                                        ? 'bg-red-500/20 border-red-400/60 text-red-300 hover:bg-red-500/35'
                                        : 'bg-sky-500/20 border-sky-400/60 text-sky-300 hover:bg-sky-500/35'}"
                                    data-vid="${v.id}"
                                    data-relacao="${isNeg ? 'negativa' : 'positiva'}"
                                    title="Relação ${isNeg ? 'Negativa (Vermelha)' : 'Positiva (Azul)'} — clique para alternar">
                                    ${isNeg ? '− Neg' : '+ Pos'}
                                </button>
                                ${p > 0 ? `
                                    <button type="button"
                                        class="btn-player-toggle-interludio px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${isUsado
                                            ? 'bg-white/5 border-white/20 text-white/40 line-through hover:text-white/75'
                                            : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/30'}"
                                        data-vid="${v.id}"
                                        data-usado="${isUsado}"
                                        title="${isUsado ? 'Bônus gasto neste interlúdio — clique para restaurar' : 'Bônus disponível neste interlúdio — clique para marcar como usado'}">
                                        ${isUsado ? 'Usado' : 'Disp.'}
                                    </button>
                                ` : ''}
                            ` : (isUsado && p > 0 ? `
                                <span class="px-1.5 py-0.5 rounded-full text-[10px] uppercase border border-white/15 bg-white/5 text-white/40 line-through" title="Já utilizado neste interlúdio">Usado</span>
                            ` : '')}
                        </div>
                    </div>
                </div>
            `;
        };

        const playerPortraitHtml = user.imagemUrl
            ? `
                <div class="w-52 h-52 sm:w-64 sm:h-64 xl:w-80 xl:h-80 rounded-full p-1.5 border-4 portrait-ring bg-black/70 overflow-hidden flex items-center justify-center relative">
                    <img src="${UI.escapeHtml(user.imagemUrl)}" alt="${UI.escapeHtml(user.codinome)}"
                        class="w-full h-full object-cover rounded-full"
                        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div style="display:none;" class="w-full h-full rounded-full bg-white/5 flex-col items-center justify-center gap-2">
                        <img src="./rock2.png" alt="Logo" class="w-20 h-20 opacity-40">
                        <span class="font-title text-2xl text-white/40 uppercase">${UI.escapeHtml(user.codinome)}</span>
                    </div>
                </div>
            `
            : `
                <div class="w-52 h-52 sm:w-64 sm:h-64 xl:w-80 xl:h-80 rounded-full p-1.5 border-4 portrait-ring bg-black/70 overflow-hidden flex flex-col items-center justify-center gap-3 relative">
                    <img src="./rock2.png" alt="${UI.escapeHtml(user.codinome)}" class="w-24 h-24 opacity-45 drop-shadow-2xl">
                    <span class="font-title text-xl text-white/40 uppercase tracking-widest">${UI.escapeHtml(user.codinome)}</span>
                </div>
            `;

        const html = `
            <div class="w-full animate-fade-in pb-20">
                <!-- Top Utility Bar -->
                <header class="flex flex-wrap justify-between items-center gap-4 py-4 mb-8 border-b border-white/10">
                    <div class="flex items-center gap-4">
                        <img src="./rock2.png" alt="Logo" class="w-11 h-11 drop-shadow-xl" onerror="this.style.display='none'">
                        <div>
                            <span class="font-title text-sm uppercase tracking-widest text-white/60 block">Toca do Coelho</span>
                            <p class="text-white/45 text-xs">${UI.escapeHtml(playerNames[user.codinome] || "Jogador(a)")}</p>
                        </div>
                    </div>
                    <div class="flex gap-4 items-center">
                        <div class="card !p-3 !px-4 flex items-center gap-3 hover:translate-y-0">
                            <span class="text-2xl font-bold text-highlight">${user.pontosDeSangue}</span>
                            <div class="w-7 h-7 rounded-full bg-red-900/30 flex items-center justify-center">
                                <img src="./bloodpoints.webp" alt="Pontos de Sangue" onerror="this.style.display='none';">
                            </div>
                        </div>
                        <button id="btn-logout" class="text-white/50 hover:text-white uppercase text-xs tracking-wider p-2 transition-colors">
                            ${actions.isMasterView ? 'Voltar pro Dashboard' : 'Sair'}
                        </button>
                    </div>
                </header>

                <!-- Hero / Vínculos (inspirado no layout de ficha) -->
                <section class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-12 mb-12 border-b border-white/10">
                    <div class="lg:col-span-7 xl:col-span-8 order-2 lg:order-1 space-y-9">
                        <div>
                            <h1 class="text-5xl sm:text-6xl md:text-7xl uppercase tracking-wider text-highlight leading-none drop-shadow-[0_0_25px_rgba(255,255,255,0.12)]">
                                ${UI.escapeHtml(user.codinome)}
                            </h1>
                            <p class="text-white/45 text-sm italic mt-2">${UI.escapeHtml(playerNames[user.codinome] || "Sobrevivente")}</p>
                        </div>

                        <!-- Pontos de Relação -->
                        <div>
                            <div class="flex items-center gap-3 flex-wrap">
                                <div class="inline-block bg-white/95 text-black px-4 py-1 rounded-sm shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                                    <h2 class="text-xl sm:text-2xl uppercase tracking-wider text-black leading-none">Pontos de Relação</h2>
                                </div>
                                <button type="button"
                                    class="btn-vinculo-info w-8 h-8 rounded-full border border-white/25 bg-white/5 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center text-sm italic font-bold transition-all"
                                    title="Ver bônus dos Pontos de Relação">i</button>
                            </div>
                            <p class="text-xs uppercase tracking-[0.2em] text-white/50 mt-2 mb-5">O que você pensa de outros</p>

                            ${pontosDeRelacao.length === 0
                                ? '<p class="text-white/35 italic text-sm">Nenhum vínculo de relação registrado ainda.</p>'
                                : `<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5">
                                    ${pontosDeRelacao.map(v => renderBondItem(v, true)).join('')}
                                </div>`
                            }
                        </div>

                        <!-- Vínculos Conquistados -->
                        <div>
                            <div class="flex items-center gap-3 flex-wrap">
                                <div class="inline-block bg-white/95 text-black px-4 py-1 rounded-sm shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                                    <h2 class="text-xl sm:text-2xl uppercase tracking-wider text-black leading-none">Vínculos Conquistados</h2>
                                </div>
                                <button type="button"
                                    class="btn-vinculo-info w-8 h-8 rounded-full border border-white/25 bg-white/5 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center text-sm italic font-bold transition-all"
                                    title="Ver bônus dos Vínculos Conquistados">i</button>
                            </div>
                            <p class="text-xs uppercase tracking-[0.2em] text-white/50 mt-2 mb-5">O que outros pensam de você</p>

                            ${vinculosConquistados.length === 0
                                ? '<p class="text-white/35 italic text-sm">Nenhum vínculo conquistado ainda.</p>'
                                : `<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5">
                                    ${vinculosConquistados.map(v => renderBondItem(v, false)).join('')}
                                </div>`
                            }
                        </div>
                    </div>

                    <!-- Portrait em Destaque -->
                    <div class="lg:col-span-5 xl:col-span-4 order-1 lg:order-2 flex flex-col items-center justify-center">
                        ${playerPortraitHtml}
                    </div>
                </section>

                <!-- Teia de Sangue & Vantagens -->
                <main>
                    <h2 class="text-3xl mb-6 text-white/90 uppercase tracking-wider">Teia de Sangue</h2>
                    ${vantagens.length === 0 ? '<p class="text-white/50 italic">Nenhuma vantagem disponível no momento.</p>' : ''}
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${vantagens.map(v => {
                            const custo = Math.max(0, parseInt(v.custo, 10) || 0);
                            const isLocked = v.isLocked === true;
                            const podeComprar = temSaldo(custo) && !isLocked;
                            const botaoDisabled = (!podeComprar || isLocked) ? 'opacity-50 cursor-not-allowed' : 'btn-primary bg-[#050505]';
                            const textoBotao = isLocked
                                ? 'Bloqueado'
                                : (!temSaldo(custo) ? 'Sangue Insuficiente' : (custo === 0 ? 'Adquirir - Gratuito' : `Comprar - ${custo} pts`));
                            const cardOpacity = isLocked ? 'opacity-60 grayscale-[50%]' : '';
                            
                            return `
                                <div class="card flex flex-col justify-between ${cardOpacity}">
                                    <div>
                                        <div class="flex justify-between items-start mb-2 gap-2">
                                            <h3 class="text-xl text-white/90">${UI.escapeHtml(v.nome)}</h3>
                                            <span class="text-xs uppercase px-2 py-1 bg-white/10 rounded text-white/70 flex-shrink-0">${UI.escapeHtml(v.tipo)}</span>
                                        </div>
                                        ${isLocked ? `
                                            <div class="flex flex-col items-center justify-center my-6">
                                                <img src="./cadeado.png" class="w-12 h-12 opacity-80 mb-3" onerror="this.style.display='none'">
                                                ${v.preRequisito ? `<p class="text-mestre-orange text-xs text-center border border-mestre-orange/30 rounded p-1.5 w-full bg-black/40">Pré-Requisito: ${UI.escapeHtml(v.preRequisito)}</p>` : ''}
                                            </div>
                                        ` : `
                                            <p class="text-white/60 text-sm mb-4 min-h-[4rem]">${UI.escapeHtml(v.descricao)}</p>
                                            ${v.crisUrl ? `<a href="${UI.escapeHtml(v.crisUrl)}" target="_blank" class="text-xs text-blue-400 hover:text-blue-300 underline mb-4 inline-block">C.R.I.S.</a>` : ''}
                                        `}
                                    </div>
                                    <button class="w-full font-bold uppercase tracking-wider rounded-lg px-4 py-3 transition-all flex items-center justify-center gap-2 ${botaoDisabled}" 
                                            data-id="${v.id}"
                                            ${!podeComprar ? 'disabled title="Você não pode comprar esta Vantagem agora"' : ''}>
                                        ${textoBotao}
                                        ${podeComprar && custo > 0 ? `<img src="./bloodpoints.webp" class="w-5 h-5 pointer-events-none" onerror="this.style.display='none'">` : ''}
                                    </button>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    ${vantagensFeitas.length > 0 ? `
                        <h2 class="text-3xl mt-16 mb-6 text-highlight uppercase tracking-wider">Suas Vantagens Adquiridas</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            ${vantagensFeitas.map((v, idx) => `
                                <div class="glass p-4 rounded-lg flex flex-col border border-white/5 relative">
                                    <h3 class="text-lg text-white/85">${UI.escapeHtml(v.nome)}</h3>
                                    <p class="text-sm text-white/50 mt-1 mb-2">${UI.escapeHtml(v.descricao)}</p>
                                    ${v.crisUrl ? `<a href="${UI.escapeHtml(v.crisUrl)}" target="_blank" class="text-xs text-blue-400 hover:text-blue-300 underline mb-1">C.R.I.S.</a>` : ''}
                                    <span class="text-[10px] text-white/25 mt-1 mb-2 align-bottom italic">Adquirida em: ${new Date(v.dataCompra).toLocaleString()}</span>
                                    ${actions.isMasterView ? `<button class="w-full btn-devolver mt-2 bg-red-900/40 hover:bg-red-900/80 border border-red-500/30 text-white/80 text-xs font-bold py-1.5 rounded transition-colors" data-vidx="${idx}">Estornar / Devolver</button>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </main>
            </div>
        `;
        
        UI.container.appendChild(UI.htmlToElement(html));

        document.getElementById('btn-logout').addEventListener('click', actions.onLogout);

        // Info Modal buttons (Pontos de Relação / Vínculos Conquistados)
        document.querySelectorAll('.btn-vinculo-info').forEach(btn => {
            btn.addEventListener('click', () => UI.showVinculoRulesModal());
        });

        // Player dot clicks (Pontos de Relação)
        document.querySelectorAll('.btn-dot-action').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const clickedDot = parseInt(btn.getAttribute('data-dot'), 10);
                const current = parseInt(btn.getAttribute('data-pontos'), 10) || 0;
                const newPontos = current === clickedDot ? clickedDot - 1 : clickedDot;
                if (actions.onUpdateVinculo) {
                    actions.onUpdateVinculo(vid, { pontos: newPontos });
                }
            });
        });

        // Player relation polarity toggle
        document.querySelectorAll('.btn-player-toggle-relacao').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const curr = btn.getAttribute('data-relacao');
                const next = curr === 'negativa' ? 'positiva' : 'negativa';
                if (actions.onUpdateVinculo) {
                    actions.onUpdateVinculo(vid, { relacao: next });
                }
            });
        });

        // Player interlúdio usage toggle
        document.querySelectorAll('.btn-player-toggle-interludio').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const curr = btn.getAttribute('data-usado') === 'true';
                if (actions.onUpdateVinculo) {
                    actions.onUpdateVinculo(vid, { usadoInterludio: !curr });
                }
            });
        });

        // Bind clicks de compra
        document.querySelectorAll('button[data-id]').forEach(btn => {
            if(!btn.disabled) {
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.getAttribute('data-id');
                    const vantagem = vantagens.find(v => v.id === id);
                    if(vantagem) actions.onBuy(vantagem);
                });
            }
        });

        // Click Devolver (somente se master view)
        document.querySelectorAll('.btn-devolver').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-vidx'), 10);
                const v = vantagensFeitas[idx];
                if (v && confirm(`Devolver ${v.nome}? Os pontos voltarão para o inventário do jogador.`)) {
                    if (actions.onDevolver) actions.onDevolver(v);
                }
            });
        });
    },

    renderMasterPlayersListHtml: (jogadores) => {
        if (jogadores.length === 0) return '<p class="text-white/30">Nenhum jogador encontrado.</p>';
        return jogadores.map(j => `
            <div class="card !p-4 flex flex-col justify-between">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                        ${UI.renderCircularAvatar(j.imagemUrl, j.codinome, 'w-12 h-12', 'border-mestre-orange/50', 'text-base')}
                        <div class="min-w-0">
                            <h3 class="text-lg text-white truncate">${UI.escapeHtml(j.codinome)}</h3>
                            <p class="text-xs text-white/40 truncate">${UI.escapeHtml(playerNames[j.codinome] || "Jogador")} - ID: ${j.id}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 flex-shrink-0">
                        <button class="btn-edit-player-img w-8 h-8 rounded bg-mestre-orange/20 hover:bg-mestre-orange/40 flex items-center justify-center text-mestre-orange transition-colors" data-id="${j.id}" title="Alterar imagem do personagem">🖼</button>
                        <button class="btn-view-player w-8 h-8 rounded bg-blue-600/30 hover:bg-blue-600/60 flex items-center justify-center font-bold text-blue-200 transition-colors" data-id="${j.id}" title="Ver Lojinha">&#128065;</button>
                    </div>
                </div>
                <div class="flex items-center gap-3 mt-4 self-end">
                    <button class="btn-decrease w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold text-white transition-colors" data-id="${j.id}" data-current="${j.pontosDeSangue}">-</button>
                    <input type="number" id="pts-${j.id}" class="w-16 bg-black/50 border border-white/20 rounded pl-2 py-1 text-center font-bold text-mestre-orange pointer-events-none" value="${j.pontosDeSangue}" readonly />
                    <button class="btn-increase w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold text-white transition-colors" data-id="${j.id}" data-current="${j.pontosDeSangue}">+</button>
                </div>
            </div>
        `).join('');
    },

    bindMasterPlayersList: (jogadores, actions) => {
        const container = document.getElementById('master-players-list');
        if (!container) return;

        const handlePointChange = (e, isIncrease) => {
            const id = e.currentTarget.getAttribute('data-id');
            const current = parseInt(e.currentTarget.getAttribute('data-current'), 10) || 0;
            const changeAmount = isIncrease ? 1 : (current > 0 ? -1 : 0);
            if (changeAmount !== 0) {
                e.currentTarget.parentNode.querySelector('input').value = current + changeAmount;
                actions.onUpdatePoints(id, current + changeAmount);
            }
        };
        container.querySelectorAll('.btn-decrease').forEach(b => b.addEventListener('click', e => handlePointChange(e, false)));
        container.querySelectorAll('.btn-increase').forEach(b => b.addEventListener('click', e => handlePointChange(e, true)));

        container.querySelectorAll('.btn-edit-player-img').forEach(b => {
            b.addEventListener('click', () => {
                const id = b.getAttribute('data-id');
                const player = jogadores.find(j => j.id === id);
                if (player) {
                    UI.showEditPlayerImageModal(player, (newUrl) => {
                        if (actions.onUpdatePlayerImage) actions.onUpdatePlayerImage(player.id, newUrl);
                    });
                }
            });
        });

        container.querySelectorAll('.btn-view-player').forEach(b => {
            b.addEventListener('click', () => {
                const id = b.getAttribute('data-id');
                const player = jogadores.find(j => j.id === id);
                if (player) actions.onViewPlayer(player);
            });
        });
    },

    updateMasterPlayersList: (jogadores, actions) => {
        const container = document.getElementById('master-players-list');
        if (!container) return false;
        container.innerHTML = UI.renderMasterPlayersListHtml(jogadores);
        UI.bindMasterPlayersList(jogadores, actions);
        return true;
    },

    renderMasterVinculosListHtml: (jogadores, vinculos, vinculosFilter = 'todos') => {
        const hasUsedInterludio = vinculos.some(v => Boolean(v.usadoInterludio));
        const filterBtn = (key, label) => {
            const active = vinculosFilter === key;
            return `<button type="button" class="btn-vinc-filter px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${active ? 'border-mestre-orange bg-mestre-orange/20 text-mestre-orange' : 'border-white/15 bg-white/5 text-white/50 hover:text-white'}" data-filter="${key}">${label}</button>`;
        };

        return `
            <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div class="flex items-center gap-2 flex-wrap">
                    ${filterBtn('todos', 'Todos')}
                    ${filterBtn('jogador', 'Jogadores')}
                    ${filterBtn('npc', 'NPCs')}
                </div>
                <button type="button" id="btn-reset-interludio"
                    class="px-3.5 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all ${hasUsedInterludio
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/35'
                        : 'border-white/15 bg-white/5 text-white/50 hover:text-white'}"
                    title="Restaura o uso por interlúdio de todos os vínculos">
                    ↻ Novo Interlúdio (Resetar Usos)
                </button>
            </div>

            <div class="space-y-8">
                ${jogadores.map(j => {
                    const jVinculos = vinculos
                        .filter(v => v.ownerId === j.id)
                        .filter(v => vinculosFilter === 'todos' || (v.tipo || 'npc') === vinculosFilter)
                        .sort((a, b) => ((a.direcao || 'dado') === 'dado' ? -1 : 1));
                    return `
                        <div>
                            <div class="flex items-center gap-3 mb-3">
                                ${UI.renderCircularAvatar(j.imagemUrl, j.codinome, 'w-8 h-8', 'border-mestre-orange/60', 'text-xs')}
                                <h3 class="text-base uppercase tracking-widest text-mestre-orange">${UI.escapeHtml(j.codinome)}</h3>
                                ${jVinculos.length > 0 ? `<span class="text-xs text-white/30">${jVinculos.length} vínculo${jVinculos.length > 1 ? 's' : ''}</span>` : ''}
                            </div>
                            ${jVinculos.length === 0
                                ? `<p class="text-white/30 italic py-2 px-2 text-sm">* Nenhum vínculo encontrado para este filtro.</p>`
                                : `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    ${jVinculos.map(v => {
                                        const p = parseInt(v.pontos, 10) || 0;
                                        const isNeg = v.relacao === 'negativa';
                                        const isRecebido = v.direcao === 'recebido';
                                        const isUsado = Boolean(v.usadoInterludio);
                                        const targetUser = v.targetUserId ? jogadores.find(x => x.id === v.targetUserId) : null;
                                        const displayImg = v.imagemUrl || targetUser?.imagemUrl || '';
                                        const ringColor = p === 0
                                            ? 'border-white/30'
                                            : (isNeg ? 'border-red-400/80' : 'border-sky-400/80');
                                        return `
                                            <div class="card !p-4 flex flex-col justify-between gap-3 border-white/10">
                                                <div class="flex items-center gap-3">
                                                    ${UI.renderCircularAvatar(displayImg, v.nome, 'w-14 h-14', ringColor, 'text-lg')}
                                                    <div class="min-w-0 flex-1">
                                                        <div class="flex items-center justify-between gap-2">
                                                            <h4 class="text-lg text-white truncate">${UI.escapeHtml(v.nome)}</h4>
                                                            <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-white/10 text-white/70 flex-shrink-0">${v.tipo === 'jogador' ? 'Jogador' : 'NPC'}</span>
                                                        </div>
                                                        <div class="flex flex-wrap items-center gap-1.5 mt-1">
                                                            <span class="text-[10px] uppercase px-1.5 py-0.5 rounded ${isRecebido ? 'bg-purple-500/20 text-purple-300' : 'bg-white/10 text-white/60'}">
                                                                ${isRecebido ? 'Conquistado' : 'Relação'}
                                                            </span>
                                                            ${targetUser && !isRecebido ? `<span class="text-[10px] text-white/40 italic">↳ Espelha em ${UI.escapeHtml(targetUser.codinome)}</span>` : ''}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div class="flex items-center justify-between pt-2 border-t border-white/10 gap-2 flex-wrap">
                                                    <div class="flex items-center gap-1.5 flex-wrap">
                                                        <div class="flex items-center gap-1.5 ${isUsado && p > 0 ? 'opacity-45' : ''}">
                                                            ${UI.renderDots(p, v.relacao, true, `data-vid="${v.id}" data-pontos="${p}"`)}
                                                        </div>
                                                        <button type="button"
                                                            class="btn-master-toggle-relacao px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border transition-all ${isNeg
                                                                ? 'bg-red-500/20 border-red-400/60 text-red-300 hover:bg-red-500/35'
                                                                : 'bg-sky-500/20 border-sky-400/60 text-sky-300 hover:bg-sky-500/35'}"
                                                            data-vid="${v.id}"
                                                            data-relacao="${isNeg ? 'negativa' : 'positiva'}"
                                                            title="Alternar relação Positiva / Negativa">
                                                            ${isNeg ? 'Negativa' : 'Positiva'}
                                                        </button>
                                                        ${p > 0 ? `
                                                            <button type="button"
                                                                class="btn-master-toggle-interludio px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border transition-all ${isUsado
                                                                    ? 'bg-white/5 border-white/20 text-white/40 line-through hover:text-white/75'
                                                                    : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/30'}"
                                                                data-vid="${v.id}"
                                                                data-usado="${isUsado}"
                                                                title="${isUsado ? 'Bônus gasto neste interlúdio — clique para restaurar' : 'Bônus disponível neste interlúdio — clique para marcar como usado'}">
                                                                ${isUsado ? 'Usado' : 'Disp.'}
                                                            </button>
                                                        ` : ''}
                                                    </div>
                                                    <div class="flex items-center gap-2 ml-auto">
                                                        <button type="button" class="text-xs text-blue-400 hover:text-blue-300 font-bold uppercase edit-vinculo transition-colors px-1" data-vid="${v.id}" title="Editar nome e imagem">Editar</button>
                                                        <button type="button" class="text-xs text-red-500 hover:text-red-400 font-bold uppercase delete-vinculo transition-colors px-1" data-vid="${v.id}" title="Excluir vínculo">✕</button>
                                                    </div>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>`
                            }
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    },

    bindMasterVinculosList: (jogadores, vinculos, actions) => {
        const wrapper = document.getElementById('master-vinculos-list-wrapper');
        if (!wrapper) return;

        wrapper.querySelectorAll('.btn-vinc-filter').forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                if (actions.onFilterVinculos) actions.onFilterVinculos(filter);
            });
        });

        const resetBtn = document.getElementById('btn-reset-interludio');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm('Iniciar novo interlúdio e restaurar o uso de todos os vínculos?')) {
                    if (actions.onResetInterludio) actions.onResetInterludio();
                }
            });
        }

        wrapper.querySelectorAll('.btn-dot-action').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const clickedDot = parseInt(btn.getAttribute('data-dot'), 10);
                const current = parseInt(btn.getAttribute('data-pontos'), 10) || 0;
                const newPontos = current === clickedDot ? clickedDot - 1 : clickedDot;
                if (actions.onUpdateVinculo) actions.onUpdateVinculo(vid, { pontos: newPontos });
            });
        });

        wrapper.querySelectorAll('.btn-master-toggle-relacao').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const curr = btn.getAttribute('data-relacao');
                const next = curr === 'negativa' ? 'positiva' : 'negativa';
                if (actions.onUpdateVinculo) actions.onUpdateVinculo(vid, { relacao: next });
            });
        });

        wrapper.querySelectorAll('.btn-master-toggle-interludio').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const curr = btn.getAttribute('data-usado') === 'true';
                if (actions.onUpdateVinculo) actions.onUpdateVinculo(vid, { usadoInterludio: !curr });
            });
        });

        wrapper.querySelectorAll('.edit-vinculo').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                const v = vinculos.find(item => item.id === vid);
                if (v) {
                    UI.showEditVinculoModal(v, (updates) => {
                        if (actions.onEditVinculo) actions.onEditVinculo(v.id, updates);
                    });
                }
            });
        });

        wrapper.querySelectorAll('.delete-vinculo').forEach(btn => {
            btn.addEventListener('click', () => {
                const vid = btn.getAttribute('data-vid');
                if (confirm("Tem certeza que quer excluir este Vínculo?")) {
                    if (actions.onDeleteVinculo) actions.onDeleteVinculo(vid);
                }
            });
        });
    },

    updateMasterVinculosList: (jogadores, vinculos, actions, vinculosFilter = 'todos') => {
        const wrapper = document.getElementById('master-vinculos-list-wrapper');
        if (!wrapper) return false;
        wrapper.innerHTML = UI.renderMasterVinculosListHtml(jogadores, vinculos, vinculosFilter);
        UI.bindMasterVinculosList(jogadores, vinculos, actions);
        return true;
    },

    getPresetCharacters: (jogadores, vinculos) => {
        const map = new Map();
        const playerByName = new Map();

        jogadores.forEach(j => {
            const key = `player:${j.id}`;
            const entry = {
                nome: j.codinome,
                imagemUrl: j.imagemUrl || '',
                tipo: 'jogador',
                targetUserId: j.id
            };
            map.set(key, entry);
            playerByName.set(j.codinome.trim().toLowerCase(), key);
        });

        vinculos.forEach(v => {
            const nomeTrim = (v.nome || '').trim();
            if (!nomeTrim) return;
            const norm = nomeTrim.toLowerCase();

            // Se corresponder a um jogador (por targetUserId ou codinome), aproveita foto se o user não tiver
            const matchedPlayerKey = v.targetUserId
                ? `player:${v.targetUserId}`
                : playerByName.get(norm);

            if (matchedPlayerKey && map.has(matchedPlayerKey)) {
                const existing = map.get(matchedPlayerKey);
                if (!existing.imagemUrl && v.imagemUrl) {
                    existing.imagemUrl = v.imagemUrl;
                }
                return;
            }

            const key = `char:${norm}`;
            if (!map.has(key)) {
                map.set(key, {
                    nome: nomeTrim,
                    imagemUrl: v.imagemUrl || '',
                    tipo: v.tipo === 'jogador' ? 'jogador' : 'npc',
                    targetUserId: v.targetUserId || ''
                });
            } else {
                const existing = map.get(key);
                if (!existing.imagemUrl && v.imagemUrl) {
                    existing.imagemUrl = v.imagemUrl;
                }
            }
        });

        const list = Array.from(map.values());
        list.sort((a, b) => {
            if (a.tipo !== b.tipo) return a.tipo === 'jogador' ? -1 : 1;
            return a.nome.localeCompare(b.nome, 'pt-BR');
        });
        return list;
    },

    renderVinculoPresetOptionsHtml: (jogadores, vinculos) => {
        const presets = UI.getPresetCharacters(jogadores, vinculos);
        if (presets.length === 0) {
            return '<li class="px-3 py-2 text-xs text-white/40 italic">Nenhum personagem disponível ainda.</li>';
        }
        return presets.map(c => `
            <li class="px-3 py-2 text-sm text-white hover:bg-white/10 cursor-pointer transition-colors flex items-center justify-between gap-2"
                data-targetid="${UI.escapeHtml(c.targetUserId || '')}"
                data-nome="${UI.escapeHtml(c.nome)}"
                data-img="${UI.escapeHtml(c.imagemUrl || '')}"
                data-tipo="${c.tipo}">
                <div class="flex items-center gap-2.5 min-w-0">
                    ${UI.renderCircularAvatar(c.imagemUrl, c.nome, 'w-7 h-7', 'border-white/25', 'text-[10px]')}
                    <span class="truncate">${UI.escapeHtml(c.nome)}</span>
                </div>
                <span class="text-[10px] uppercase px-1.5 py-0.5 rounded flex-shrink-0 ${c.tipo === 'jogador' ? 'bg-sky-500/20 text-sky-300' : 'bg-mestre-orange/20 text-mestre-orange'}">
                    ${c.tipo === 'jogador' ? 'Jogador' : 'NPC'}
                </span>
            </li>
        `).join('');
    },

    setVinculoFormTipo: (tipo) => {
        const tipoInput = document.getElementById('vinc-tipo');
        if (tipoInput) tipoInput.value = tipo;
        document.querySelectorAll('.btn-vinc-tipo-opt').forEach(b => {
            const active = b.getAttribute('data-tipo') === tipo;
            b.className = active
                ? 'btn-vinc-tipo-opt py-2 px-3 rounded-lg border text-sm font-bold transition-all border-mestre-orange bg-mestre-orange/20 text-white'
                : 'btn-vinc-tipo-opt py-2 px-3 rounded-lg border text-sm font-bold transition-all border-white/15 bg-white/5 text-white/50 hover:text-white';
        });
    },

    setVinculoFormPreview: (url) => {
        const imgPreview = document.getElementById('vinc-img-preview');
        if (!imgPreview) return;
        if (url && url.trim()) {
            imgPreview.innerHTML = `<img src="${UI.escapeHtml(url.trim())}" class="w-full h-full object-cover" onerror="this.parentNode.innerHTML='<span class=\\'text-red-400 text-xs\\'>!</span>'">`;
        } else {
            imgPreview.innerHTML = `<span class="text-white/40 text-xs">?</span>`;
        }
    },

    bindVinculoPresetDropdown: () => {
        const vincTargetList = document.getElementById('vinc-target-list');
        const vincTargetLabel = document.getElementById('vinc-target-label');
        const vincTargetInput = document.getElementById('vinc-targetUserId');
        const nomeInput = document.getElementById('vinc-nome');
        const imgInput = document.getElementById('vinc-imagem');
        if (!vincTargetList) return;

        vincTargetList.querySelectorAll('li[data-nome]').forEach(li => {
            li.addEventListener('click', () => {
                const nome = li.dataset.nome || '';
                const img = li.dataset.img || '';
                const tipo = li.dataset.tipo === 'jogador' ? 'jogador' : 'npc';
                const targetId = li.dataset.targetid || '';

                if (vincTargetInput) vincTargetInput.value = targetId;
                if (vincTargetLabel) {
                    vincTargetLabel.textContent = `${nome} (${tipo === 'jogador' ? 'Jogador' : 'NPC'})`;
                    vincTargetLabel.className = 'text-white';
                }
                if (nomeInput) nomeInput.value = nome;
                if (imgInput) imgInput.value = img;
                UI.setVinculoFormPreview(img);
                UI.setVinculoFormTipo(tipo);
                vincTargetList.classList.add('hidden');
            });
        });
    },

    updateVinculoPresetDropdown: (jogadores, vinculos) => {
        const vincTargetList = document.getElementById('vinc-target-list');
        if (!vincTargetList) return false;
        vincTargetList.innerHTML = UI.renderVinculoPresetOptionsHtml(jogadores, vinculos);
        UI.bindVinculoPresetDropdown();
        return true;
    },

    resetVinculoForm: () => {
        const form = document.getElementById('form-vinculo');
        if (!form) return;
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        setVal('vinc-nome', '');
        setVal('vinc-imagem', '');
        setVal('vinc-imagem-file', '');
        setVal('vinc-targetUserId', '');
        setVal('vinc-pontos', '0');
        const targetLabel = document.getElementById('vinc-target-label');
        if (targetLabel) { targetLabel.textContent = 'Escolher personagem já criado (opcional)...'; targetLabel.className = 'text-white/50'; }
        const ptsText = document.getElementById('vinc-pontos-text');
        if (ptsText) ptsText.textContent = '0';
        UI.setVinculoFormPreview('');
        document.querySelectorAll('.btn-form-dot').forEach(d => {
            d.className = 'dot-btn dot-empty hover:scale-125 cursor-pointer btn-form-dot';
        });
    },

    renderMasterDashboard: (jogadores, vantagens, vinculos = [], actions, activeTab = 'vantagens', vinculosFilter = 'todos') => {
        UI.setTitle('Painel do Mestre');
        UI.clear();

        const renderVantagensTab = () => `
            <div class="card mb-8 border-white/10 !bg-black/20">
                <h3 class="text-lg text-mestre-orange mb-3 uppercase tracking-wider">Criar Nova Vantagem</h3>
                <form id="form-vantagem" class="space-y-4">
                    <div>
                        <div id="custom-owner-select" class="relative select-none">
                            <button type="button" id="v-owner-btn"
                                class="input-field !py-2 !text-sm flex justify-between items-center w-full text-left"
                                data-value="">
                                <span id="v-owner-label" class="text-white/50">Atribuir a um Jogador...</span>
                                <svg class="w-4 h-4 text-white/40 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                            </button>
                            <input type="hidden" id="v-ownerId" required>
                            <ul id="v-owner-list" class="hidden absolute z-50 w-full mt-1 rounded-lg border border-white/20 overflow-hidden shadow-2xl"
                                style="background:#0d0d0d;">
                                <li class="px-3 py-2 text-white/40 text-sm cursor-default italic">Selecione um jogador...</li>
                                ${jogadores.map(j => `
                                    <li class="px-3 py-2 text-sm text-white hover:bg-white/10 cursor-pointer transition-colors" data-id="${j.id}" data-label="${UI.escapeHtml(j.codinome)}">${UI.escapeHtml(j.codinome)}</li>
                                `).join('')}
                            </ul>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input id="v-nome" class="input-field !py-2 !text-sm" placeholder="Nome" required />
                        <input id="v-tipo" class="input-field !py-2 !text-sm" placeholder="Tipo (Passiva, Ação...)" required />
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" id="v-pre" class="input-field !py-2 !text-sm flex-grow" placeholder="Pré-Requisito (Opcional)" />
                        <input type="url" id="v-cris" class="input-field !py-2 !text-sm" placeholder="URL C.R.I.S. (Opcional)" />
                    </div>
                    <textarea id="v-desc" class="input-field !py-2 !text-sm" placeholder="Descrição da vantagem..." rows="2" required></textarea>
                    <div class="flex items-center gap-4">
                        <input type="number" id="v-custo" min="0" class="input-field !py-2 !text-sm w-32" placeholder="Custo (0+)" required />
                        <input type="hidden" id="v-edit-id" value="" />
                        <button type="submit" id="btn-submit-v" class="btn-primary flex-1 py-2 font-bold rounded">Gravar no Banco</button>
                        <button type="button" id="btn-cancel-v" class="hidden text-white/50 hover:text-white px-2">Cancelar</button>
                    </div>
                </form>
            </div>

            <div class="space-y-10">
                ${jogadores.map(j => {
                    const jVantagens = vantagens.filter(v => v.ownerId === j.id);
                    const cardsHtml = jVantagens.length === 0
                        ? `<p class="text-white/30 italic py-4 px-2">* Nenhuma vantagem criada para este personagem ainda.</p>`
                        : `<div class="relative group/row">
                            <button class="scroll-left-btn absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-black/70 hover:bg-black rounded-full text-white/60 hover:text-white transition-all opacity-0 group-hover/row:opacity-100 -translate-x-2 group-hover/row:translate-x-1 border border-white/10" data-row="${j.id}">‹</button>
                            <div id="row-${j.id}" class="flex gap-4 overflow-x-auto pb-3 px-1 scroll-smooth" style="scrollbar-width:none; -ms-overflow-style:none;">
                                ${jVantagens.map(v => `
                                    <div class="flex-shrink-0 w-56 card !p-4 flex flex-col justify-between border-white/10 hover:border-mestre-orange/40 transition-colors" style="min-height:160px;">
                                        <div>
                                            <div class="flex justify-between items-start gap-1 mb-1">
                                                <h4 class="text-white text-base leading-tight">${UI.escapeHtml(v.nome)}</h4>
                                                <span class="text-[10px] bg-white/10 px-1.5 py-0.5 rounded whitespace-nowrap flex-shrink-0">${UI.escapeHtml(v.tipo)}</span>
                                            </div>
                                            <p class="text-[11px] text-white/40 mt-1 line-clamp-3">${UI.escapeHtml(v.descricao || '')}</p>
                                            ${v.preRequisito ? `<p class="text-[10px] text-mestre-orange/70 mt-1 italic">Pré: ${UI.escapeHtml(v.preRequisito)}</p>` : ''}
                                            ${v.crisUrl ? `<a href="${UI.escapeHtml(v.crisUrl)}" target="_blank" class="text-[10px] text-blue-400 hover:text-blue-300 underline mt-1 inline-block">C.R.I.S.</a>` : ''}
                                        </div>
                                        <div class="flex justify-between items-center mt-3 pt-2 border-t border-white/10">
                                            <span class="text-xs font-bold text-mestre-orange flex items-center gap-1">${(parseInt(v.custo, 10) || 0) === 0 ? 'Gratuito (0)' : `${v.custo} <img src="./bloodpoints.webp" class="w-3 h-3">`}</span>
                                            <div class="flex gap-2 items-center">
                                                <button class="text-base toggle-lock-vantagem transition-opacity hover:opacity-70" data-id="${v.id}" data-locked="${Boolean(v.isLocked)}" title="${v.isLocked ? 'Destravar' : 'Travar'}">${v.isLocked ? '🔒' : '🔓'}</button>
                                                <button class="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase edit-vantagem transition-colors" data-vid="${v.id}">✏</button>
                                                <button class="text-[10px] text-red-500 hover:text-red-400 font-bold uppercase delete-vantagem transition-colors" data-id="${v.id}">✕</button>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                            <button class="scroll-right-btn absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-black/70 hover:bg-black rounded-full text-white/60 hover:text-white transition-all opacity-0 group-hover/row:opacity-100 translate-x-2 group-hover/row:-translate-x-1 border border-white/10" data-row="${j.id}">›</button>
                        </div>`;
                    return `
                        <div>
                            <div class="flex items-center gap-3 mb-3">
                                <span class="w-2 h-2 rounded-full bg-mestre-orange inline-block"></span>
                                <h3 class="text-base uppercase tracking-widest text-mestre-orange">${UI.escapeHtml(j.codinome)}</h3>
                                ${jVantagens.length > 0 ? `<span class="text-xs text-white/30">${jVantagens.length} vantagem${jVantagens.length > 1 ? 's' : ''}</span>` : ''}
                            </div>
                            ${cardsHtml}
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        const renderVinculosTab = () => `
            <div class="card mb-8 border-white/10 !bg-black/20">
                <h3 class="text-lg text-mestre-orange mb-4 uppercase tracking-wider">Criar Vínculo</h3>
                <form id="form-vinculo" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Para quem -->
                        <div>
                            <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Para quem é o vínculo</label>
                            <div id="custom-vinc-owner" class="relative select-none">
                                <button type="button" id="vinc-owner-btn" class="input-field !py-2 !text-sm flex justify-between items-center w-full text-left">
                                    <span id="vinc-owner-label" class="text-white/50">Selecione o Jogador...</span>
                                    <svg class="w-4 h-4 text-white/40 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                                </button>
                                <input type="hidden" id="vinc-ownerId" required>
                                <ul id="vinc-owner-list" class="hidden absolute z-50 w-full mt-1 rounded-lg border border-white/20 overflow-hidden shadow-2xl" style="background:#0d0d0d;">
                                    ${jogadores.map(j => `
                                        <li class="px-3 py-2 text-sm text-white hover:bg-white/10 cursor-pointer transition-colors" data-id="${j.id}" data-label="${UI.escapeHtml(j.codinome)}">${UI.escapeHtml(j.codinome)}</li>
                                    `).join('')}
                                </ul>
                            </div>
                        </div>

                        <!-- Tipo (Jogador / NPC) -->
                        <div>
                            <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Tipo de Vínculo</label>
                            <input type="hidden" id="vinc-tipo" value="npc">
                            <div class="grid grid-cols-2 gap-2">
                                <button type="button" class="btn-vinc-tipo-opt py-2 px-3 rounded-lg border text-sm font-bold transition-all border-white/15 bg-white/5 text-white/50 hover:text-white" data-tipo="jogador">Jogador</button>
                                <button type="button" class="btn-vinc-tipo-opt py-2 px-3 rounded-lg border text-sm font-bold transition-all border-mestre-orange bg-mestre-orange/20 text-white" data-tipo="npc">NPC</button>
                            </div>
                        </div>
                    </div>

                    <!-- Seletor rápido de personagem já criado (Jogadores e NPCs) -->
                    <div id="vinc-target-wrapper">
                        <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Puxar personagem já criado (preenche nome e foto automaticamente)</label>
                        <div id="custom-vinc-target" class="relative select-none">
                            <button type="button" id="vinc-target-btn" class="input-field !py-2 !text-sm flex justify-between items-center w-full text-left">
                                <span id="vinc-target-label" class="text-white/50">Escolher personagem já criado (opcional)...</span>
                                <svg class="w-4 h-4 text-white/40 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                            </button>
                            <input type="hidden" id="vinc-targetUserId" value="">
                            <ul id="vinc-target-list" class="hidden absolute z-50 w-full mt-1 rounded-lg border border-white/20 overflow-y-auto max-h-60 shadow-2xl" style="background:#0d0d0d;">
                                ${UI.renderVinculoPresetOptionsHtml(jogadores, vinculos)}
                            </ul>
                        </div>
                    </div>

                    <!-- Direção -->
                    <div>
                        <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Onde aparece na ficha</label>
                        <input type="hidden" id="vinc-direcao" value="dado">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button type="button" class="btn-vinc-dir-opt py-2 px-3 rounded-lg border text-xs font-bold transition-all border-mestre-orange bg-mestre-orange/20 text-white" data-dir="dado">Ponto de Relação (o que o jogador sente)</button>
                            <button type="button" class="btn-vinc-dir-opt py-2 px-3 rounded-lg border text-xs font-bold transition-all border-white/15 bg-white/5 text-white/50 hover:text-white" data-dir="recebido">Vínculo Conquistado (o que sentem por ele)</button>
                        </div>
                    </div>

                    <!-- Nome & Imagem -->
                    <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div class="md:col-span-5">
                            <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Nome</label>
                            <input type="text" id="vinc-nome" class="input-field !py-2 !text-sm" placeholder="Nome do personagem ou NPC" required />
                        </div>
                        <div class="md:col-span-7">
                            <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Imagem (URL ou arquivo)</label>
                            <div class="flex items-center gap-3">
                                <div id="vinc-img-preview" class="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 border-2 border-white/30 bg-white/5 flex items-center justify-center">
                                    <span class="text-white/40 text-xs">?</span>
                                </div>
                                <input type="text" id="vinc-imagem" class="input-field !py-2 !text-sm flex-1" placeholder="https://... ou envie uma imagem" />
                                <input type="file" id="vinc-imagem-file" accept="image/*" class="hidden" />
                                <button type="button" id="btn-vinc-upload" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white whitespace-nowrap transition-colors">Arquivo</button>
                            </div>
                        </div>
                    </div>

                    <!-- Relação & Pontos -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                        <div>
                            <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Relação</label>
                            <input type="hidden" id="vinc-relacao" value="positiva">
                            <div class="flex gap-2">
                                <button type="button" class="btn-vinc-rel-opt flex-1 py-2 px-3 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all border-sky-400 bg-sky-500/25 text-sky-200" data-rel="positiva">Positiva (Azul)</button>
                                <button type="button" class="btn-vinc-rel-opt flex-1 py-2 px-3 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all border-white/15 bg-white/5 text-white/50 hover:text-white" data-rel="negativa">Negativa (Vermelha)</button>
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs text-white/50 uppercase tracking-wider mb-1.5">Quantidade de Pontos (<span id="vinc-pontos-text">0</span>/3)</label>
                            <input type="hidden" id="vinc-pontos" value="0">
                            <div id="vinc-form-dots" class="flex items-center gap-3 py-2 px-3 rounded-lg bg-white/5 border border-white/15 w-fit">
                                <button type="button" class="dot-btn dot-empty hover:scale-125 cursor-pointer btn-form-dot" data-dot="1"></button>
                                <button type="button" class="dot-btn dot-empty hover:scale-125 cursor-pointer btn-form-dot" data-dot="2"></button>
                                <button type="button" class="dot-btn dot-empty hover:scale-125 cursor-pointer btn-form-dot" data-dot="3"></button>
                            </div>
                        </div>
                    </div>

                    <button type="submit" class="w-full btn-primary py-2.5 font-bold rounded-lg uppercase tracking-wider text-sm">Criar Vínculo</button>
                </form>
            </div>

            <!-- Lista de Vínculos por Personagem (isolada do formulário) -->
            <div id="master-vinculos-list-wrapper">
                ${UI.renderMasterVinculosListHtml(jogadores, vinculos, vinculosFilter)}
            </div>
        `;

        const html = `
            <div class="w-full animate-fade-in pb-20">
                <header class="flex justify-between items-center py-6 mb-8 border-b border-mestre-brown/30">
                    <div class="flex items-center gap-5">
                        <img src="./rock2.png" alt="Logo" class="w-14 h-14 drop-shadow-xl hidden md:block" onerror="this.style.display='none'">
                        <div>
                            <h1 class="text-3xl md:text-4xl uppercase tracking-widest text-mestre-orange">Painel do Mestre</h1>
                            <p class="text-white/50 text-sm mt-1">Gerenciamento de Campanha</p>
                        </div>
                    </div>
                    <button id="btn-logout-mestre" class="text-white/50 hover:text-white uppercase text-sm p-2">Sair</button>
                </header>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <!-- Gerenciamento Jogadores -->
                    <div class="lg:col-span-12 xl:col-span-5">
                        <h2 class="text-2xl mb-4 text-white/85 flex items-center gap-2">Jogadores e Sangue <span class="bg-red-600 w-3 h-3 rounded-full inline-block"></span></h2>
                        <div id="master-players-list" class="flex flex-col gap-4">
                            ${UI.renderMasterPlayersListHtml(jogadores)}
                        </div>
                    </div>

                    <!-- Abas: Catálogo de Vantagens | Vínculos -->
                    <div class="lg:col-span-12 xl:col-span-7">
                        <div class="flex items-center gap-2 mb-6 border-b border-white/10 pb-3">
                            <button type="button"
                                class="master-tab-btn px-4 py-2 rounded-lg font-title text-lg uppercase tracking-wider border transition-all ${activeTab === 'vantagens' ? 'border-mestre-orange bg-mestre-orange/15 text-mestre-orange' : 'border-white/10 text-white/50 hover:text-white'}"
                                data-tab="vantagens">
                                Catálogo de Vantagens
                            </button>
                            <button type="button"
                                class="master-tab-btn px-4 py-2 rounded-lg font-title text-lg uppercase tracking-wider border transition-all ${activeTab === 'vinculos' ? 'border-mestre-orange bg-mestre-orange/15 text-mestre-orange' : 'border-white/10 text-white/50 hover:text-white'}"
                                data-tab="vinculos">
                                Vínculos
                            </button>
                        </div>

                        ${activeTab === 'vinculos' ? renderVinculosTab() : renderVantagensTab()}
                    </div>
                </div>
            </div>
        `;
        
        UI.container.appendChild(UI.htmlToElement(html));

        document.getElementById('btn-logout-mestre').addEventListener('click', actions.onLogout);

        // Master Tab Switcher
        document.querySelectorAll('.master-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-tab');
                if (actions.onSwitchTab) actions.onSwitchTab(tab);
            });
        });

        UI.bindMasterPlayersList(jogadores, actions);

        if (activeTab === 'vantagens') {
            // Create / Edit Vantagem Form
            document.getElementById('form-vantagem').addEventListener('submit', (e) => {
                e.preventDefault();
                const ownerId = document.getElementById('v-ownerId').value;
                if (!ownerId) {
                    UI.showToast('Selecione um jogador para atribuir a vantagem.', 'error');
                    return;
                }
                const editId = document.getElementById('v-edit-id').value;
                const payload = {
                    ownerId,
                    nome: document.getElementById('v-nome').value.trim(),
                    tipo: document.getElementById('v-tipo').value.trim(),
                    crisUrl: document.getElementById('v-cris').value.trim(),
                    preRequisito: document.getElementById('v-pre').value.trim(),
                    descricao: document.getElementById('v-desc').value.trim(),
                    custo: Math.max(0, parseInt(document.getElementById('v-custo').value, 10) || 0)
                };
                if (editId) actions.onEditVantagem(editId, payload);
                else actions.onCreateVantagem(payload);
            });
            
            document.getElementById('btn-cancel-v').addEventListener('click', (e) => {
                document.getElementById('form-vantagem').reset();
                document.getElementById('v-edit-id').value = "";
                document.getElementById('v-ownerId').value = "";
                document.getElementById('v-owner-label').textContent = "Atribuir a um Jogador...";
                document.getElementById('v-owner-label').className = 'text-white/50';
                document.getElementById('btn-submit-v').innerText = "Gravar no Banco";
                e.currentTarget.classList.add('hidden');
            });

            // Custom Dropdown Logic
            const ownerBtn = document.getElementById('v-owner-btn');
            const ownerList = document.getElementById('v-owner-list');
            const ownerLabel = document.getElementById('v-owner-label');
            const ownerInput = document.getElementById('v-ownerId');

            ownerBtn.addEventListener('click', () => ownerList.classList.toggle('hidden'));
            ownerList.querySelectorAll('li[data-id]').forEach(li => {
                li.addEventListener('click', () => {
                    ownerInput.value = li.dataset.id;
                    ownerLabel.textContent = li.dataset.label;
                    ownerLabel.className = 'text-white';
                    ownerList.classList.add('hidden');
                });
            });

            // Edit Button Populate
            document.querySelectorAll('.edit-vantagem').forEach(b => {
                b.addEventListener('click', () => {
                    const vid = b.getAttribute('data-vid');
                    const v = vantagens.find(item => item.id === vid);
                    if (!v) return;
                    document.getElementById('v-ownerId').value = v.ownerId;
                    const matchOption = document.querySelector(`#v-owner-list li[data-id="${v.ownerId}"]`);
                    if (matchOption) {
                        document.getElementById('v-owner-label').textContent = matchOption.dataset.label;
                        document.getElementById('v-owner-label').className = 'text-white';
                    }
                    document.getElementById('v-nome').value = v.nome;
                    document.getElementById('v-tipo').value = v.tipo;
                    document.getElementById('v-cris').value = v.crisUrl || "";
                    document.getElementById('v-pre').value = v.preRequisito || "";
                    document.getElementById('v-desc').value = v.descricao || "";
                    document.getElementById('v-custo').value = v.custo ?? 0;
                    document.getElementById('v-edit-id').value = v.id;
                    document.getElementById('btn-submit-v').innerText = "Atualizar Vantagem";
                    document.getElementById('btn-cancel-v').classList.remove('hidden');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            });

            document.querySelectorAll('.delete-vantagem').forEach(b => {
                b.addEventListener('click', () => {
                    if(confirm("Tem certeza que quer apagar essa Vantagem do Catálogo?")) {
                        actions.onDeleteVantagem(b.getAttribute('data-id'));
                    }
                });
            });

            document.querySelectorAll('.toggle-lock-vantagem').forEach(b => {
                b.addEventListener('click', () => {
                    const id = b.getAttribute('data-id');
                    const isLocked = b.getAttribute('data-locked') === 'true';
                    actions.onToggleLock(id, !isLocked);
                });
            });

            document.querySelectorAll('.scroll-left-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const row = document.getElementById('row-' + btn.getAttribute('data-row'));
                    if (row) row.scrollBy({ left: -240, behavior: 'smooth' });
                });
            });
            document.querySelectorAll('.scroll-right-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const row = document.getElementById('row-' + btn.getAttribute('data-row'));
                    if (row) row.scrollBy({ left: 240, behavior: 'smooth' });
                });
            });
        } else {
            // Vínculos Tab Event Listeners
            const vincOwnerBtn = document.getElementById('vinc-owner-btn');
            const vincOwnerList = document.getElementById('vinc-owner-list');
            const vincOwnerLabel = document.getElementById('vinc-owner-label');
            const vincOwnerInput = document.getElementById('vinc-ownerId');

            vincOwnerBtn.addEventListener('click', () => vincOwnerList.classList.toggle('hidden'));
            vincOwnerList.querySelectorAll('li[data-id]').forEach(li => {
                li.addEventListener('click', () => {
                    vincOwnerInput.value = li.dataset.id;
                    vincOwnerLabel.textContent = li.dataset.label;
                    vincOwnerLabel.className = 'text-white';
                    vincOwnerList.classList.add('hidden');
                });
            });

            const vincTargetBtn = document.getElementById('vinc-target-btn');
            const vincTargetList = document.getElementById('vinc-target-list');
            const vincTargetInput = document.getElementById('vinc-targetUserId');

            vincTargetBtn.addEventListener('click', () => vincTargetList.classList.toggle('hidden'));
            UI.bindVinculoPresetDropdown();

            // Tipo toggle (Jogador / NPC)
            const tipoInput = document.getElementById('vinc-tipo');
            document.querySelectorAll('.btn-vinc-tipo-opt').forEach(btn => {
                btn.addEventListener('click', () => {
                    const tipo = btn.getAttribute('data-tipo');
                    UI.setVinculoFormTipo(tipo);
                    if (tipo !== 'jogador') {
                        vincTargetInput.value = '';
                    }
                });
            });

            // Direção toggle (dado / recebido)
            const dirInput = document.getElementById('vinc-direcao');
            document.querySelectorAll('.btn-vinc-dir-opt').forEach(btn => {
                btn.addEventListener('click', () => {
                    const dir = btn.getAttribute('data-dir');
                    dirInput.value = dir;
                    document.querySelectorAll('.btn-vinc-dir-opt').forEach(b => {
                        const active = b.getAttribute('data-dir') === dir;
                        b.className = active
                            ? 'btn-vinc-dir-opt py-2 px-3 rounded-lg border text-xs font-bold transition-all border-mestre-orange bg-mestre-orange/20 text-white'
                            : 'btn-vinc-dir-opt py-2 px-3 rounded-lg border text-xs font-bold transition-all border-white/15 bg-white/5 text-white/50 hover:text-white';
                    });
                });
            });

            // Relação & Pontos form controls
            const relInput = document.getElementById('vinc-relacao');
            const ptsInput = document.getElementById('vinc-pontos');
            const ptsText = document.getElementById('vinc-pontos-text');

            const syncFormDots = () => {
                const p = parseInt(ptsInput.value, 10) || 0;
                const isNeg = relInput.value === 'negativa';
                ptsText.textContent = p;
                document.querySelectorAll('.btn-form-dot').forEach(d => {
                    const idx = parseInt(d.getAttribute('data-dot'), 10);
                    d.className = `dot-btn hover:scale-125 cursor-pointer btn-form-dot ${idx <= p ? (isNeg ? 'dot-negative-filled' : 'dot-positive-filled') : 'dot-empty'}`;
                });
            };

            document.querySelectorAll('.btn-vinc-rel-opt').forEach(btn => {
                btn.addEventListener('click', () => {
                    const rel = btn.getAttribute('data-rel');
                    relInput.value = rel;
                    document.querySelectorAll('.btn-vinc-rel-opt').forEach(b => {
                        const bRel = b.getAttribute('data-rel');
                        const active = bRel === rel;
                        if (active && rel === 'positiva') {
                            b.className = 'btn-vinc-rel-opt flex-1 py-2 px-3 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all border-sky-400 bg-sky-500/25 text-sky-200';
                        } else if (active && rel === 'negativa') {
                            b.className = 'btn-vinc-rel-opt flex-1 py-2 px-3 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all border-red-400 bg-red-500/25 text-red-200';
                        } else {
                            b.className = 'btn-vinc-rel-opt flex-1 py-2 px-3 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all border-white/15 bg-white/5 text-white/50 hover:text-white';
                        }
                    });
                    syncFormDots();
                });
            });

            document.querySelectorAll('.btn-form-dot').forEach(dot => {
                dot.addEventListener('click', () => {
                    const clicked = parseInt(dot.getAttribute('data-dot'), 10);
                    const curr = parseInt(ptsInput.value, 10) || 0;
                    ptsInput.value = curr === clicked ? clicked - 1 : clicked;
                    syncFormDots();
                });
            });

            // Image preview + local file compression
            const imgInput = document.getElementById('vinc-imagem');
            imgInput.addEventListener('input', () => UI.setVinculoFormPreview(imgInput.value));

            const fileInput = document.getElementById('vinc-imagem-file');
            document.getElementById('btn-vinc-upload').addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                try {
                    const dataUrl = await UI.compressImageFile(file, 256);
                    imgInput.value = dataUrl;
                    UI.setVinculoFormPreview(dataUrl);
                } catch (err) {
                    UI.showToast(err.message, 'error');
                }
            });

            // Submit form-vinculo
            document.getElementById('form-vinculo').addEventListener('submit', (e) => {
                e.preventDefault();
                const ownerId = vincOwnerInput.value;
                if (!ownerId) {
                    UI.showToast('Selecione para quem esse vínculo está sendo criado.', 'error');
                    return;
                }
                const nome = document.getElementById('vinc-nome').value.trim();
                const tipo = tipoInput.value;
                let targetUserId = vincTargetInput.value || null;
                if (tipo === 'jogador' && !targetUserId) {
                    const autoMatch = jogadores.find(j => j.codinome.toLowerCase() === nome.toLowerCase() && j.id !== ownerId);
                    if (autoMatch) targetUserId = autoMatch.id;
                }
                actions.onCreateVinculo({
                    ownerId,
                    nome,
                    imagemUrl: imgInput.value.trim(),
                    tipo,
                    direcao: dirInput.value,
                    targetUserId,
                    relacao: relInput.value,
                    pontos: parseInt(ptsInput.value, 10) || 0
                });
            });

            UI.bindMasterVinculosList(jogadores, vinculos, actions);
        }
    },

    showConfirmModal: (title, message, onConfirm) => {
        const modalContainer = document.getElementById('modal-container');
        modalContainer.innerHTML = '';
        modalContainer.className = 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm opacity-0 transition-opacity duration-300 px-4';
        
        const modalHtml = `
            <div class="card w-full max-w-md !bg-gray-900 border-white/20 transform scale-95 transition-transform duration-300" id="modal-box">
                <h3 class="text-2xl text-white mb-2">${UI.escapeHtml(title)}</h3>
                <p class="text-white/70 mb-6">${UI.escapeHtml(message)}</p>
                <div class="flex justify-end gap-4">
                    <button id="modal-cancel" class="px-4 py-2 text-sm text-white/50 hover:text-white transition-colors">Cancelar</button>
                    <button id="modal-confirm" class="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 rounded font-bold transition-colors">Confirmar</button>
                </div>
            </div>
        `;
        
        modalContainer.appendChild(UI.htmlToElement(modalHtml));
        setTimeout(() => {
            modalContainer.classList.remove('opacity-0');
            document.getElementById('modal-box').classList.remove('scale-95');
        }, 10);

        const closeModal = () => {
            modalContainer.classList.add('opacity-0');
            document.getElementById('modal-box').classList.add('scale-95');
            setTimeout(() => modalContainer.classList.add('hidden'), 300);
        };

        document.getElementById('modal-cancel').addEventListener('click', closeModal);
        document.getElementById('modal-confirm').addEventListener('click', () => {
            closeModal();
            onConfirm();
        });
    },

    showVinculoRulesModal: () => {
        const modalContainer = document.getElementById('modal-container');
        modalContainer.innerHTML = '';
        modalContainer.className = 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm opacity-0 transition-opacity duration-300 px-4';

        const modalHtml = `
            <div class="card w-full max-w-lg !bg-[#0c0c0c] border-white/20 transform scale-95 transition-transform duration-300 max-h-[90vh] overflow-y-auto" id="modal-box">
                <div class="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
                    <h3 class="text-2xl uppercase tracking-wider text-white">Pontos de Relação</h3>
                    <button id="modal-info-close-x" class="text-white/50 hover:text-white text-xl leading-none px-2">✕</button>
                </div>
                <p class="text-sm text-white/75 mb-5 leading-relaxed">
                    Conexões estabelecidas com personagens ou NPCs vão de <strong>0 a 3 pontos</strong>, podendo ser <strong class="text-sky-400">positivas</strong> (afetivas/amorosas) ou <strong class="text-red-400">negativas</strong> (raiva/desentendimento). Cada bônus pode ser usado <strong>1 vez por interlúdio</strong>.
                </p>

                <div class="space-y-4">
                    <div class="rounded-lg border border-sky-400/35 bg-sky-950/20 p-4">
                        <h4 class="text-lg uppercase tracking-wider text-sky-300 mb-2">Pontos Positivos (Azul)</h4>
                        <p class="text-xs text-white/70 mb-3">Somados ao valor final de um teste à sua escolha envolvendo a pessoa relacionada (1x por interlúdio).</p>
                        <ul class="space-y-1.5 text-sm text-white/90">
                            <li class="flex justify-between border-b border-sky-400/15 pb-1"><span>1 ponto</span><strong class="text-sky-300">1D6</strong></li>
                            <li class="flex justify-between border-b border-sky-400/15 pb-1"><span>2 pontos</span><strong class="text-sky-300">1D10</strong></li>
                            <li class="flex justify-between"><span>3 pontos</span><strong class="text-sky-300">2D12</strong></li>
                        </ul>
                    </div>

                    <div class="rounded-lg border border-red-400/35 bg-red-950/20 p-4">
                        <h4 class="text-lg uppercase tracking-wider text-red-400 mb-2">Pontos Negativos (Vermelho)</h4>
                        <p class="text-xs text-white/70 mb-3">Somados ao dano de um ataque contra o alvo ou em testes contra a pessoa relacionada (1x por interlúdio).</p>
                        <ul class="space-y-1.5 text-sm text-white/90">
                            <li class="flex justify-between border-b border-red-400/15 pb-1"><span>1 ponto</span><strong class="text-red-300">1D6 / +5 de dano</strong></li>
                            <li class="flex justify-between border-b border-red-400/15 pb-1"><span>2 pontos</span><strong class="text-red-300">1D10 / +10 de dano</strong></li>
                            <li class="flex justify-between"><span>3 pontos</span><strong class="text-red-300">1D12 / +20 de dano</strong></li>
                        </ul>
                    </div>
                </div>

                <div class="flex justify-end mt-6">
                    <button id="modal-info-close" class="btn-primary px-5 py-2 text-sm rounded font-bold uppercase tracking-wider transition-colors">Fechar</button>
                </div>
            </div>
        `;

        modalContainer.appendChild(UI.htmlToElement(modalHtml));
        setTimeout(() => {
            modalContainer.classList.remove('opacity-0');
            document.getElementById('modal-box').classList.remove('scale-95');
        }, 10);

        const closeModal = () => {
            modalContainer.classList.add('opacity-0');
            document.getElementById('modal-box').classList.add('scale-95');
            setTimeout(() => modalContainer.classList.add('hidden'), 300);
        };

        document.getElementById('modal-info-close').addEventListener('click', closeModal);
        document.getElementById('modal-info-close-x').addEventListener('click', closeModal);
        modalContainer.addEventListener('click', (e) => {
            if (e.target === modalContainer) closeModal();
        }, { once: true });
    },

    showEditVinculoModal: (vinculo, onSave) => {
        const modalContainer = document.getElementById('modal-container');
        modalContainer.innerHTML = '';
        modalContainer.className = 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm opacity-0 transition-opacity duration-300 px-4';

        const modalHtml = `
            <div class="card w-full max-w-md !bg-[#0c0c0c] border-white/20 transform scale-95 transition-transform duration-300" id="modal-box">
                <h3 class="text-2xl text-mestre-orange uppercase tracking-wider mb-4">Editar Vínculo</h3>
                <form id="modal-edit-vinc-form" class="space-y-4">
                    <div class="flex justify-center">
                        <div id="modal-vinc-preview" class="w-24 h-24 rounded-full overflow-hidden border-2 border-white/30 bg-white/5 flex items-center justify-center">
                            ${vinculo.imagemUrl
                                ? `<img src="${UI.escapeHtml(vinculo.imagemUrl)}" class="w-full h-full object-cover">`
                                : `<span class="font-title text-2xl text-white/40">${UI.escapeHtml((vinculo.nome || '?').charAt(0).toUpperCase())}</span>`}
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs text-white/50 uppercase tracking-wider mb-1">Nome</label>
                        <input type="text" id="modal-vinc-nome" class="input-field !py-2 !text-sm" value="${UI.escapeHtml(vinculo.nome)}" required />
                    </div>
                    <div>
                        <label class="block text-xs text-white/50 uppercase tracking-wider mb-1">Imagem (URL ou arquivo)</label>
                        <div class="flex gap-2">
                            <input type="text" id="modal-vinc-img" class="input-field !py-2 !text-sm flex-1" value="${UI.escapeHtml(vinculo.imagemUrl || '')}" placeholder="https://..." />
                            <input type="file" id="modal-vinc-file" accept="image/*" class="hidden" />
                            <button type="button" id="btn-modal-vinc-upload" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white">Arquivo</button>
                        </div>
                    </div>
                    <div class="flex justify-end gap-3 pt-2">
                        <button type="button" id="modal-vinc-cancel" class="px-4 py-2 text-sm text-white/50 hover:text-white">Cancelar</button>
                        <button type="submit" class="btn-primary px-5 py-2 text-sm rounded font-bold uppercase tracking-wider">Salvar</button>
                    </div>
                </form>
            </div>
        `;

        modalContainer.appendChild(UI.htmlToElement(modalHtml));
        setTimeout(() => {
            modalContainer.classList.remove('opacity-0');
            document.getElementById('modal-box').classList.remove('scale-95');
        }, 10);

        const closeModal = () => {
            modalContainer.classList.add('opacity-0');
            document.getElementById('modal-box').classList.add('scale-95');
            setTimeout(() => modalContainer.classList.add('hidden'), 300);
        };

        const imgInput = document.getElementById('modal-vinc-img');
        const preview = document.getElementById('modal-vinc-preview');
        const updatePreview = (url) => {
            if (url && url.trim()) {
                preview.innerHTML = `<img src="${UI.escapeHtml(url.trim())}" class="w-full h-full object-cover">`;
            } else {
                preview.innerHTML = `<span class="font-title text-2xl text-white/40">?</span>`;
            }
        };
        imgInput.addEventListener('input', () => updatePreview(imgInput.value));

        const fileInput = document.getElementById('modal-vinc-file');
        document.getElementById('btn-modal-vinc-upload').addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
                const dataUrl = await UI.compressImageFile(file, 256);
                imgInput.value = dataUrl;
                updatePreview(dataUrl);
            } catch (err) {
                UI.showToast(err.message, 'error');
            }
        });

        document.getElementById('modal-vinc-cancel').addEventListener('click', closeModal);
        document.getElementById('modal-edit-vinc-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const nome = document.getElementById('modal-vinc-nome').value.trim();
            const imagemUrl = imgInput.value.trim();
            closeModal();
            onSave({ nome, imagemUrl });
        });
    },

    showEditPlayerImageModal: (jogador, onSave) => {
        const modalContainer = document.getElementById('modal-container');
        modalContainer.innerHTML = '';
        modalContainer.className = 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm opacity-0 transition-opacity duration-300 px-4';

        const modalHtml = `
            <div class="card w-full max-w-md !bg-[#0c0c0c] border-white/20 transform scale-95 transition-transform duration-300" id="modal-box">
                <h3 class="text-2xl text-mestre-orange uppercase tracking-wider mb-1">Imagem do Personagem</h3>
                <p class="text-xs text-white/50 mb-4">${UI.escapeHtml(jogador.codinome)}</p>
                <form id="modal-player-img-form" class="space-y-4">
                    <div class="flex justify-center">
                        <div id="modal-player-preview" class="w-32 h-32 rounded-full overflow-hidden border-2 border-mestre-orange/60 bg-white/5 flex items-center justify-center">
                            ${jogador.imagemUrl
                                ? `<img src="${UI.escapeHtml(jogador.imagemUrl)}" class="w-full h-full object-cover">`
                                : `<span class="font-title text-3xl text-white/40">${UI.escapeHtml(jogador.codinome.charAt(0).toUpperCase())}</span>`}
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs text-white/50 uppercase tracking-wider mb-1">URL da Imagem ou Arquivo</label>
                        <div class="flex gap-2">
                            <input type="text" id="modal-player-img-url" class="input-field !py-2 !text-sm flex-1" value="${UI.escapeHtml(jogador.imagemUrl || '')}" placeholder="https://..." />
                            <input type="file" id="modal-player-img-file" accept="image/*" class="hidden" />
                            <button type="button" id="btn-modal-player-upload" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white">Arquivo</button>
                        </div>
                    </div>
                    <div class="flex justify-end gap-3 pt-2">
                        <button type="button" id="modal-player-cancel" class="px-4 py-2 text-sm text-white/50 hover:text-white">Cancelar</button>
                        <button type="submit" class="btn-primary px-5 py-2 text-sm rounded font-bold uppercase tracking-wider">Salvar Foto</button>
                    </div>
                </form>
            </div>
        `;

        modalContainer.appendChild(UI.htmlToElement(modalHtml));
        setTimeout(() => {
            modalContainer.classList.remove('opacity-0');
            document.getElementById('modal-box').classList.remove('scale-95');
        }, 10);

        const closeModal = () => {
            modalContainer.classList.add('opacity-0');
            document.getElementById('modal-box').classList.add('scale-95');
            setTimeout(() => modalContainer.classList.add('hidden'), 300);
        };

        const imgInput = document.getElementById('modal-player-img-url');
        const preview = document.getElementById('modal-player-preview');
        const updatePreview = (url) => {
            if (url && url.trim()) {
                preview.innerHTML = `<img src="${UI.escapeHtml(url.trim())}" class="w-full h-full object-cover">`;
            } else {
                preview.innerHTML = `<span class="font-title text-3xl text-white/40">${UI.escapeHtml(jogador.codinome.charAt(0).toUpperCase())}</span>`;
            }
        };
        imgInput.addEventListener('input', () => updatePreview(imgInput.value));

        const fileInput = document.getElementById('modal-player-img-file');
        document.getElementById('btn-modal-player-upload').addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
                const dataUrl = await UI.compressImageFile(file, 450);
                imgInput.value = dataUrl;
                updatePreview(dataUrl);
            } catch (err) {
                UI.showToast(err.message, 'error');
            }
        });

        document.getElementById('modal-player-cancel').addEventListener('click', closeModal);
        document.getElementById('modal-player-img-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const url = imgInput.value.trim();
            closeModal();
            onSave(url);
        });
    },

    showToast: (msg, type = 'info') => {
        const container = document.getElementById('toast-container');
        const bg = type === 'error' ? 'bg-red-600' : (type === 'success' ? 'bg-green-600' : 'bg-gray-800');
        const html = `
            <div class="${bg} text-white px-4 py-3 rounded shadow-lg flex items-center gap-3 animate-fade-in translate-x-4 opacity-0 border border-white/10" style="animation-fill-mode: forwards; animation-name: slideInRight;">
                <span class="text-sm font-medium">${UI.escapeHtml(msg)}</span>
            </div>
        `;
        
        if (!document.querySelector('style#toast-style')) {
            const style = document.createElement('style');
            style.id = 'toast-style';
            style.innerHTML = `
                @keyframes slideInRight { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
                @keyframes fadeOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(20px); opacity: 0; } }
            `;
            document.head.appendChild(style);
        }

        const el = UI.htmlToElement(html);
        container.appendChild(el);

        setTimeout(() => {
            el.style.animationName = 'fadeOutRight';
            setTimeout(() => el.remove(), 400); 
        }, 3000);
    }
};
