import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

import {
    getDatabase,
    ref,
    onValue,
    set
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

/* FIREBASE */
const firebaseConfig = {

    databaseURL:
        "https://TU-PROYECTO-DEFAULT-RTDB.firebaseio.com/"
};

const app = initializeApp(firebaseConfig);

const db = getDatabase(app);

/* ESTADO BOMBA */
let estadoBombaActual = false;

/* ELEMENTOS */
const tempEl =
    document.getElementById('temp');

const humEl =
    document.getElementById('hum');

const suelo1El =
    document.getElementById('suelo1');

const suelo2El =
    document.getElementById('suelo2');

const btnBomba =
    document.getElementById('btn-bomba');

const txtBomba =
    document.getElementById('bomba-txt');

/* GRAFICA */
let opcionesGrafica = {

    chart: {

        type: 'line',

        height: 320,

        fill: {
        type: 'gradient',
        gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.4,
            opacityTo: 0.05
            }
        },

        toolbar: {
            show: false
        },

        animations: {

            enabled: true,

            easing: 'smooth',

            speed: 300
        },

        dropShadow: {

            enabled: true,

            top: 4,

            left: 0,

            blur: 6,

            opacity: 0.1
        }
    },

    colors: [
        '#5fa777',
        '#89c29a'
    ],

    stroke: {

        curve: 'smooth',

        width: 4
    },

    series: [

        {
            name: 'Sensor S1',
            data: []
        },

        {
            name: 'Sensor S2',
            data: []
        }
    ],

    xaxis: {

        categories: [],

        labels: {

            style: {

                colors: '#6b7f73',

                fontSize: '10px'
            }
        }
    },

    yaxis: {

        max: 4095,

        min: 0
    },

    markers: {

        size: 4
    },

    tooltip: {

        theme: 'light'
    },

    grid: {

        borderColor: '#e4efe4',

        strokeDashArray: 5
    }
};

let chart = new ApexCharts(
    document.querySelector("#chart"),
    opcionesGrafica
);

chart.render();

/* HISTORIAL */
let historialS1 = [];

let historialS2 = [];

let historialTiempo = [];

const LIMITE_LECTURAS = 8;

/* MONITOREO */
const monitoreoRef =
    ref(db, '/monitoreo');

onValue(monitoreoRef, (snapshot) => {

    const data = snapshot.val();

    if (data) {

        /* TARJETAS */
        tempEl.innerHTML =
            `${data.temperatura}<span class="unit">°C</span>`;

        humEl.innerHTML =
            `${data.humedad}<span class="unit">%</span>`;

        suelo1El.innerHTML =
            `${data.suelo1}<span class="unit">raw</span>`;

        suelo2El.innerHTML =
            `${data.suelo2}<span class="unit">raw</span>`;

        /* HORA */
        const horaLectura =
            new Date().toLocaleTimeString(
                [],
                {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }
            );

        /* LIMITE */
        if (
            historialS1.length >= LIMITE_LECTURAS
        ) {

            historialS1.shift();

            historialS2.shift();

            historialTiempo.shift();
        }

        /* NUEVOS DATOS */
        historialS1.push(data.suelo1);

        historialS2.push(data.suelo2);

        historialTiempo.push(horaLectura);

        /* ACTUALIZAR GRAFICA */
        chart.updateOptions({

            series: [

                {
                    name: 'Sensor S1',
                    data: historialS1
                },

                {
                    name: 'Sensor S2',
                    data: historialS2
                }
            ],

            xaxis: {

                categories: historialTiempo
            }
        });
    }
});

/* ESTADO BOMBA */
const bombaRef =
    ref(db, '/control/bomba');

onValue(bombaRef, (snapshot) => {

    estadoBombaActual =
        snapshot.val() || false;

    if (estadoBombaActual) {

        txtBomba.innerText =
            "ENCENDIDA";

        txtBomba.className =
            "online";

        btnBomba.innerText =
            "FORZAR APAGADO";

        btnBomba.className =
            "btn btn-off";

    } else {

        txtBomba.innerText =
            "APAGADA";

        txtBomba.className =
            "offline";

        btnBomba.innerText =
            "FORZAR ENCENDIDO";

        btnBomba.className =
            "btn btn-on";
    }
});

/* BOTON */
btnBomba.addEventListener('click', () => {

    set(
        ref(db, '/control/bomba'),
        !estadoBombaActual
    );
});