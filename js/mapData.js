const FLOOR8_DATA = {
    '0,0': { // Habitación 803 - Protagonista
        name: 'Habitación 803',
        size: 3,
        rooms: {
            '0,0': { name: 'Cuarto Principal', accessible: true },
            '1,0': { name: 'Baño', accessible: true },
            '2,0': { name: 'Sala', accessible: true },
            '0,1': { name: 'Pasillo Entrada', accessible: true },
            '1,1': { name: 'Puerta Salida', accessible: true, isDoor: true, needsKey: 'llave_803' },
            '2,1': { name: 'Mesa', accessible: true }
        },
        items: {
            '0,0': [{ id: 'cuchillo', name: 'Cuchillo de Cocina', description: 'Un cuchillo afilado de la cocina.' }],
            '2,1': [{ id: 'llave_803', name: 'Llave Habitación 803', description: 'La llave para salir de tu habitación.' }]
        },
        notes: {},
        startPos: { x: 0, y: 0 }
    },
    '1,0': { // Pasillo
        name: 'Pasillo Piso 8',
        size: 3,
        rooms: {
            '0,0': { name: 'Pasillo', accessible: true },
            '1,0': { name: 'Ventana', accessible: true, isWindow: true },
            '2,0': { name: 'Pasillo', accessible: true },
            '0,1': { name: 'Pasillo', accessible: true },
            '1,1': { name: 'Pasillo Central', accessible: true },
            '2,1': { name: 'Pasillo', accessible: true }
        },
        items: {},
        notes: {},
        interactions: {
            '1,0': { text: 'Miras por la ventana... Hay caos e incendios en las calles. La ciudad está en llamas.' }
        }
    },
    '2,0': { // Habitación 802 - Alex
        name: 'Habitación 802 - Alex',
        size: 3,
        rooms: {
            '0,0': { name: 'Sala', accessible: true },
            '1,0': { name: 'Cuarto', accessible: true },
            '2,0': { name: 'Baño', accessible: true },
            '0,1': { name: 'Entrada', accessible: true },
            '1,1': { name: 'Pasillo', accessible: true },
            '2,1': { name: 'Cocina', accessible: true }
        },
        items: {
            '1,0': [{ id: 'llave_emergencia', name: 'Llave de Emergencia', description: 'Una llave con una etiqueta que dice "804 - Emergencia".' }]
        },
        notes: {}
    },
    '0,1': { // Pasillo con plantas
        name: 'Pasillo Habitación 804',
        size: 3,
        rooms: {
            '0,0': { name: 'Pasillo', accessible: true },
            '1,0': { name: 'Planta Verde', accessible: true },
            '2,0': { name: 'Planta Roja', accessible: true },
            '0,1': { name: 'Puerta 804', accessible: true, isDoor: true, needsKey: 'llave_emergencia' },
            '1,1': { name: 'Pasillo', accessible: true },
            '2,1': { name: 'Pasillo', accessible: true }
        },
        items: {
            '1,0': [{ id: 'hierba_verde', name: 'Hierba Verde', description: 'Una planta medicinal.' }],
            '2,0': [{ id: 'hierba_roja', name: 'Hierba Roja', description: 'Una planta medicinal rara.' }]
        },
        notes: {}
    },
    '1,1': { // Habitación 804 - Luna
        name: 'Habitación 804 - Luna',
        size: 3,
        rooms: {
            '0,0': { name: 'Sala', accessible: true },
            '1,0': { name: 'Mesa', accessible: true },
            '2,0': { name: 'Cuarto Luna', accessible: true, isDoor: true, needsKey: 'llave_emergencia' },
            '0,1': { name: 'Entrada', accessible: true },
            '1,1': { name: 'Pasillo', accessible: true },
            '2,1': { name: 'Cocina', accessible: true }
        },
        items: {},
        notes: {
            '1,0': {
                id: 'nota_luna',
                title: 'Nota de Luna',
                text: 'No puedo creer que Alex haya sido tan idiota. Después de nuestra pelea, me quitó la llave de mi propia habitación. Típico de él guardarla en su cuarto como si fuera un trofeo. Si necesito entrar a mi habitación, tendré que ir a buscarlo a la 802... aunque no tengo ganas de verlo ahora.'
            }
        },
        exitToFloor7: { x: 2, y: 0 }
    },
    '2,1': { // Destruido
        name: 'Zona Destruida',
        size: 3,
        destroyed: true,
        accessible: false
    },
    '0,2': { // Escaleras - Destruido
        name: 'Escaleras - Destruidas',
        size: 3,
        destroyed: true,
        accessible: false
    },
    '1,2': { // Pasillo - Parcialmente destruido
        name: 'Pasillo - Dañado',
        size: 3,
        destroyed: true,
        accessible: false
    },
    '2,2': { // Ascensor - Destruido
        name: 'Ascensor - Destruido',
        size: 3,
        destroyed: true,
        accessible: false
    }
};
