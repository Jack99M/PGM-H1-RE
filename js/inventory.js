class Inventory {
    constructor() {
        this.items = [];
        this.maxCollections = 20;
    }

    addItem(predefinedRarity = null) {
        let value, rarity, type;

        const commonItems = ['Hierba Verde', 'Munición de Pistola', 'Vendaje', 'Llave Oxidada', 'Diario Viejo'];
        const especial1Items = ['Hierba Roja', 'Escopeta', 'Botiquín', 'Llave Maestra', 'Gema Roja'];
        const especial2Items = ['Magnum .357', 'Granada', 'Suero Curativo', 'Llave Dorada', 'Gema Azul'];
        const especial3Items = ['Rifle de Francotirador', 'Granada Incendiaria', 'Spray Medicinal', 'Tarjeta Especial', 'Gema Verde'];
        const especialItems = ['Lanzallamas', 'Mina Explosiva', 'Inyección Completa', 'Llave del Sótano', 'Gema Morada'];
        const epicoItems = ['Lanzacohetes', 'Suero T-Virus', 'Llave del Helicóptero', 'Arma Especial S.T.A.R.S.', 'Gema del Infinito'];

        if (predefinedRarity) {
            rarity = predefinedRarity;
            if (rarity === 'common') {
                value = Math.floor(Math.random() * 20) + 1;
                type = commonItems[Math.floor(Math.random() * commonItems.length)];
            } else if (rarity === 'especial1') {
                value = Math.floor(Math.random() * 15) + 21;
                type = especial1Items[Math.floor(Math.random() * especial1Items.length)];
            } else if (rarity === 'especial2') {
                value = Math.floor(Math.random() * 15) + 36;
                type = especial2Items[Math.floor(Math.random() * especial2Items.length)];
            } else if (rarity === 'especial3') {
                value = Math.floor(Math.random() * 15) + 51;
                type = especial3Items[Math.floor(Math.random() * especial3Items.length)];
            } else if (rarity === 'especial') {
                value = Math.floor(Math.random() * 15) + 66;
                type = especialItems[Math.floor(Math.random() * especialItems.length)];
            } else {
                value = Math.floor(Math.random() * 19) + 81;
                type = epicoItems[Math.floor(Math.random() * epicoItems.length)];
            }
        } else {
            value = Math.floor(Math.random() * 100) + 1;
            if (value < 20) {
                rarity = 'common';
                type = commonItems[Math.floor(Math.random() * commonItems.length)];
            } else if (value < 35) {
                rarity = 'especial1';
                type = especial1Items[Math.floor(Math.random() * especial1Items.length)];
            } else if (value < 50) {
                rarity = 'especial2';
                type = especial2Items[Math.floor(Math.random() * especial2Items.length)];
            } else if (value < 65) {
                rarity = 'especial3';
                type = especial3Items[Math.floor(Math.random() * especial3Items.length)];
            } else if (value < 80) {
                rarity = 'especial';
                type = especialItems[Math.floor(Math.random() * especialItems.length)];
            } else {
                rarity = 'epico';
                type = epicoItems[Math.floor(Math.random() * epicoItems.length)];
            }
        }

        const item = {
            id: this.items.length + 1,
            value: value,
            rarity: rarity,
            type: type,
            timestamp: Date.now()
        };

        this.items.push(item);
        return item;
    }

    getItems() {
        return this.items;
    }

    hasLegendary() {
        return this.items.some(item => item.rarity === 'epico');
    }

    getCount() {
        return this.items.length;
    }

    getCountByRarity() {
        return {
            common: this.items.filter(i => i.rarity === 'common').length,
            especial1: this.items.filter(i => i.rarity === 'especial1').length,
            especial2: this.items.filter(i => i.rarity === 'especial2').length,
            especial3: this.items.filter(i => i.rarity === 'especial3').length,
            especial: this.items.filter(i => i.rarity === 'especial').length,
            epico: this.items.filter(i => i.rarity === 'epico').length
        };
    }

    canCollectMore() {
        return this.items.length < this.maxCollections;
    }

    getSummary() {
        const counts = this.getCountByRarity();
        return {
            total: this.items.length,
            common: counts.common,
            especial1: counts.especial1,
            especial2: counts.especial2,
            especial3: counts.especial3,
            especial: counts.especial,
            epico: counts.epico
        };
    }
}
