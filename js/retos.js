// RETOS de «Propiedades periódicas». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-propiedades-retos',
    retos: [
        { id: 'grupo', txt: 'Recorre un grupo en Radio atómico y explica por qué crece aunque haya más protones.', pista: 'Elige «↓ grupo» y pulsa «Recorrer el grupo». Mira la cuenta de la carga.' },
        { id: 'interior', txt: 'Arranca un electrón interior y compara su energía con la del más externo.', pista: 'En Ionización, toca un nivel de la escalera que no sea el de arriba.' },
        { id: 'salto', txt: 'Encuentra el gran salto en las energías de ionización sucesivas.', pista: 'En Ionización, elige «ninguno» y pulsa «Seguir arrancando» varias veces.' },
        { id: 'excepcion', txt: 'Encuentra una excepción en la energía de ionización de un periodo.', pista: 'Compara el berilio con el boro, o el nitrógeno con el oxígeno.' },
        { id: 'gasnoble', txt: 'Intenta dar un electrón a un gas noble.', pista: 'En Afinidad, elige el argón y pulsa «Añadir un electrón».' },
        { id: 'iso', txt: 'Recorre una serie isoelectrónica y explica por qué los iones no miden lo mismo.', pista: 'En Radio iónico, elige el sodio y pulsa «Recorrer la serie».' },
        { id: 'flúor', txt: 'Encuentra el elemento más electronegativo.', pista: 'Arriba a la derecha de la tabla, sin contar los gases nobles.' },
    ],
});
