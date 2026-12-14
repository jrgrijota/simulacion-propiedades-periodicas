// RETOS de «Propiedades periódicas». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-propiedades-retos',
    retos: [
        { id: 'grupo', txt: i18n.t("Recorre un grupo en Radio atómico y explica por qué crece aunque haya más protones."), pista: i18n.t("Elige «↓ grupo» y pulsa «Recorrer el grupo». Mira la cuenta de la carga.") },
        { id: 'interior', txt: i18n.t("Arranca un electrón interior y compara su energía con la del más externo."), pista: i18n.t("En Ionización, toca un nivel de la escalera que no sea el de arriba.") },
        { id: 'salto', txt: i18n.t("Encuentra el gran salto en las energías de ionización sucesivas."), pista: i18n.t("En Ionización, elige «ninguno» y pulsa «Seguir arrancando» varias veces.") },
        { id: 'excepcion', txt: i18n.t("Encuentra una excepción en la energía de ionización de un periodo."), pista: i18n.t("Compara el berilio con el boro, o el nitrógeno con el oxígeno.") },
        { id: 'gasnoble', txt: i18n.t("Intenta dar un electrón a un gas noble."), pista: i18n.t("En Afinidad, elige el argón y pulsa «Añadir un electrón».") },
        { id: 'iso', txt: i18n.t("Recorre una serie isoelectrónica y explica por qué los iones no miden lo mismo."), pista: i18n.t("En Radio iónico, elige el sodio y pulsa «Recorrer la serie».") },
        { id: 'flúor', txt: i18n.t("Encuentra el elemento más electronegativo."), pista: i18n.t("Arriba a la derecha de la tabla, sin contar los gases nobles.") },
    ],
});
