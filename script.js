
"use strict";

// =====================================
// KONFIGURASI MODEM
// =====================================

const MODEM = "http://192.168.100.1";

const ENDPOINTS = {
    1: MODEM,

    2: MODEM +
       "/goform/goform_set_cmd_process?goformId=ALK_EXC_AT_CMD1&AT_CMD1=ZCARDSWITCH%3D0",

    3: MODEM +
       "/goform/goform_set_cmd_process?goformId=SET_DEVICE_MODE&debug_enable=2",

    4: MODEM +
       "/goform/goform_set_cmd_process?goformId=SET_DEVICE_MODE&debug_enable=1",

    5: MODEM +
       "/goform/goform_set_cmd_process?goformId=REBOOT_DEVICE",

    6: "https://cwithw.github.io/zxic_suanhao/gaichuan.html"
};


// =====================================
// BUKA ADMIN MODEM
// =====================================

function openModem() {
    window.open(MODEM, "_blank", "noopener");
}


// =====================================
// BUKA ENDPOINT
// =====================================

function openEndpoint() {
    window.open(
        MODEM + "/goform/goform_set_cmd_process",
        "_blank",
        "noopener"
    );
}


// =====================================
// NAVIGASI LANGKAH AKTIVASI
// =====================================

function openStep(number) {

    const url = ENDPOINTS[number];

    if (!url) {
        alert("Langkah tidak ditemukan.");
        return;
    }

    // Konfirmasi sebelum restart
    if (number === 5) {

        const confirmReboot = confirm(
            "PERINGATAN!\n\n" +
            "Modem akan direstart.\n" +
            "Koneksi internet mungkin terputus sementara.\n\n" +
            "Lanjutkan?"
        );

        if (!confirmReboot) {
            return;
        }
    }

    // Buka halaman tujuan
    window.open(url, "_blank", "noopener");
}


// =====================================
// COPY FIRMWARE
// =====================================

async function copyFirmware() {

    const firmware = document
        .getElementById("firmware")
        .textContent
        .trim();

    try {

        await navigator.clipboard.writeText(firmware);

        alert("Firmware berhasil disalin!");

    } catch (error) {

        alert("Gagal menyalin firmware. Silakan salin manual.");

    }
}


// =====================================
// CEK KONEKSI MODEM
// =====================================

async function checkConnection() {

    const status = document.getElementById("connectionStatus");

    status.textContent = "MEMERIKSA...";
    status.className = "status";

    try {

        await fetch(MODEM, {
            mode: "no-cors",
            cache: "no-store"
        });

        // no-cors tidak membuktikan modem merespons.
        status.textContent = "CEK BELUM TERVERIFIKASI";

    } catch (error) {

        status.textContent = "GAGAL MENGAKSES";

    }
}


// =====================================
// BACA INFORMASI MODEM
// =====================================

async function readModemInfo() {

    const message = document.getElementById("readStatus");
    const imei = document.getElementById("imei");

    message.textContent =
        "Mengakses informasi perangkat...";

    try {

        const response = await fetch(
            MODEM + "/goform/goform_get_cmd_process?cmd=imei",
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();

        if (data.imei) {

            imei.textContent = data.imei;

            message.textContent =
                "Informasi IMEI berhasil dibaca.";

        } else {

            message.textContent =
                "API tidak mengembalikan data IMEI. Periksa dukungan firmware.";

        }

    } catch (error) {

        message.textContent =
            "Tidak dapat membaca informasi modem. Pastikan terhubung ke Wi-Fi Rabbit XR, sudah login, dan API mendukung permintaan tersebut.";

    }

}


// POPUP INFORMASI
function closePopup() {
    const popup = document.getElementById("infoPopup");

    if (popup) {
        popup.style.display = "none";
    }
}
// ================================
// DEVICE IDENTITY POPUP
// ================================

function openIdentityPopup() {
    const popup = document.getElementById("identityPopup");
    const error = document.getElementById("identityError");

    error.textContent = "";
    popup.style.display = "flex";

    document.getElementById("deviceNumber").focus();
}

function closeIdentityPopup() {
    document.getElementById("identityPopup").style.display = "none";
}

function confirmIdentity() {
    const ip = document.getElementById("targetIP").value.trim();
    const deviceNumber = document.getElementById("deviceNumber").value.trim();
    const error = document.getElementById("identityError");

    error.textContent = "";

    // Validasi IP Address IPv4
    const ipPattern =
        /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

    if (!ipPattern.test(ip)) {
        error.textContent = "IP Address tidak valid!";
        return;
    }

    // Validasi nomor perangkat
    if (!/^\d{15}$/.test(deviceNumber)) {
        error.textContent = "Nomor perangkat harus terdiri dari 15 digit!";
        return;
    }

    // Susun URL sesuai format modem
    const command = "MODIMEI=" + deviceNumber;

    const targetURL =
        "http://" + ip +
        "/goform/goform_set_cmd_process" +
        "?goformId=ALK_EXC_AT_CMD1" +
        "&AT_CMD1=" + encodeURIComponent(command);

    // Buka halaman modem
    window.open(targetURL, "_blank");

    closeIdentityPopup();
}
// =====================================
// SELESAI
// =====================================

console.log("Rabbit XR Tools berhasil dimuat.");
