/**
 * JS DB Layer
 * Concentra toda a comunicação com o Firebase (Firestore)
 */

window.DB = {
    /**
     * Tenta fazer login checando a collection 'users'
     */
    login: async (codinome, senha) => {
        if (!db) throw new Error("Firebase DB não inicializado.");
        try {
            console.log("Tentando login no Firebase...");
            const snapshot = await db.collection("users")
                .where("codinome", "==", codinome)
                .where("password", "==", senha)
                .get();

            if (snapshot.empty) {
                return null;
            }

            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                ...doc.data()
            };
        } catch (error) {
            console.error("Erro no login:", error);
            throw error;
        }
    },

    /**
     * Busca um único usuário e escuta as alterações (Real-time).
     * Útil pro dashboard do jogador, pra ver os pontos atualizando na hora.
     */
    listenUser: (userId, callback) => {
        return db.collection("users").doc(userId).onSnapshot(doc => {
            if(doc.exists) {
                callback({ id: doc.id, ...doc.data() });
            }
        });
    },

    /**
     * Busca todos os usuários (jogadores)
     */
    getJogadores: async () => {
        const snapshot = await db.collection("users").where("role", "==", "player").get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    /**
     * Escuta jogadores em tempo real
     */
    listenJogadores: (callback) => {
        return db.collection("users").where("role", "==", "player").onSnapshot(snapshot => {
            callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
    },

    /**
     * Atualiza a imagem do personagem do jogador
     */
    updatePlayerImage: async (userId, imagemUrl) => {
        await db.collection("users").doc(userId).update({
            imagemUrl: imagemUrl || ""
        });
    },
    
    /**
     * O mestre atualiza os pontos de um jogador
     */
    updatePoints: async (userId, newPoints) => {
        await db.collection("users").doc(userId).update({
            pontosDeSangue: newPoints
        });
    },

    /**
     * Busca todas as vantagens globais construídas (ou para um jogador)
     */
    getVantagens: async (ownerId = null) => {
        let query = db.collection("vantagens");
        if (ownerId) {
            query = query.where("ownerId", "==", ownerId);
        }
        const snapshot = await query.get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    /**
     * CRUD Vantagens (Mestre)
     */
    addVantagem: async (vantagem) => {
        if (!vantagem.ownerId) throw new Error("A Vantagem precisa estar atrelada a um jogador.");
        await db.collection("vantagens").add({
            ...vantagem,
            isLocked: vantagem.isLocked || false
        });
    },
    
    editVantagem: async (id, vantagem) => {
        if (!vantagem.ownerId) throw new Error("A Vantagem precisa estar atrelada a um jogador.");
        await db.collection("vantagens").doc(id).update(vantagem);
    },
    
    toggleLockVantagem: async (id, isLocked) => {
        await db.collection("vantagens").doc(id).update({ isLocked });
    },
    
    deleteVantagem: async (vantagemId) => {
        await db.collection("vantagens").doc(vantagemId).delete();
    },

    /**
     * Devolve uma vantagem já comprada pelo jogador.
     * Restaura os pontos, remove da lista dele e recria na coleção global de compra.
     */
    devolverVantagem: async (userId, currentPoints, currentVantagens, vantagem) => {
        if (!vantagem) throw new Error("Vantagem não encontrada para estorno.");

        const custo = Math.max(0, parseInt(vantagem.custo, 10) || 0);
        const novosVantagens = currentVantagens.filter((v) => v.id !== vantagem.id);
        const newPoints = (currentPoints || 0) + custo;

        // Remove do inventario e extorna
        await db.collection("users").doc(userId).update({
            pontosDeSangue: newPoints,
            vantagens: novosVantagens
        });

        // Recria na Teia de Sangue mantendo as info (exceto data de compra)
        await db.collection("vantagens").add({
            nome: vantagem.nome,
            descricao: vantagem.descricao || "",
            tipo: vantagem.tipo || "",
            custo,
            crisUrl: vantagem.crisUrl || null,
            preRequisito: vantagem.preRequisito || "",
            isLocked: vantagem.isLocked || false,
            ownerId: userId
        });
    },

    /**
     * Fluxo completo de compra
     * Verifica saldo, desconta e adiciona vantagem na lista do player
     */
    comprarVantagem: async (userId, currentPoints, currentVantagens, vantagem) => {
        const custo = Math.max(0, parseInt(vantagem.custo, 10) || 0);
        if ((currentPoints || 0) < custo) {
            throw new Error("Pontos de Sangue insuficientes!");
        }

        const newPoints = (currentPoints || 0) - custo;
        // Salva a vantagem sem o ID da collection root para ter o próprio objeto
        const record = { ...vantagem, custo, dataCompra: new Date().toISOString() };
        const updatedVantagens = [...(currentVantagens || []), record];

        await db.collection("users").doc(userId).update({
            pontosDeSangue: newPoints,
            vantagens: updatedVantagens
        });

        // Apaga a vantagem da listagem publica para nao comprarem de novo
        await db.collection("vantagens").doc(vantagem.id).delete();
    },

    /**
     * Vínculos / Pontos de Relação
     */
    getVinculos: async () => {
        const snapshot = await db.collection("vinculos").get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    listenVinculos: (callback) => {
        return db.collection("vinculos").onSnapshot(snapshot => {
            callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
    },

    addVinculo: async (vinculo) => {
        if (!vinculo.ownerId) throw new Error("O vínculo precisa estar atribuído a um jogador.");
        if (!vinculo.nome) throw new Error("O vínculo precisa de um nome.");
        await db.collection("vinculos").add({
            ownerId: vinculo.ownerId,
            nome: vinculo.nome,
            imagemUrl: vinculo.imagemUrl || "",
            tipo: vinculo.tipo === 'jogador' ? 'jogador' : 'npc',
            direcao: vinculo.direcao === 'recebido' ? 'recebido' : 'dado',
            targetUserId: vinculo.targetUserId || null,
            pontos: Math.max(0, Math.min(3, parseInt(vinculo.pontos, 10) || 0)),
            relacao: vinculo.relacao === 'negativa' ? 'negativa' : 'positiva',
            usadoInterludio: false,
            createdAt: new Date().toISOString()
        });
    },

    editVinculo: async (id, data) => {
        await db.collection("vinculos").doc(id).update(data);
    },

    updateVinculoStatus: async (id, updates) => {
        await db.collection("vinculos").doc(id).update(updates);
    },

    resetInterludioVinculos: async () => {
        const snapshot = await db.collection("vinculos").get();
        if (snapshot.empty) return;
        const batch = db.batch();
        snapshot.docs.forEach(doc => {
            if (doc.data().usadoInterludio) {
                batch.update(doc.ref, { usadoInterludio: false });
            }
        });
        await batch.commit();
    },

    deleteVinculo: async (id) => {
        await db.collection("vinculos").doc(id).delete();
    }
};
