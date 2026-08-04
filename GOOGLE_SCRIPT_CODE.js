// Google Apps Script para Clever Timer
// Copie este código para o editor de script da sua planilha

const HEADERS = ["ID", "Date", "Water", "Coffee", "Temp", "CoffeeName", "Grind", "Notes", "Ratio", "Duration"];

function ensureHeaders(sheet) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
}

function logToRow(log) {
    return [
        log.id,
        log.date,
        log.water,
        log.coffee,
        log.temp,
        log.coffeeName || '',
        log.grind || '',
        log.notes || '',
        log.ratio || '',
        log.duration || 140
    ];
}

function doGet(e) {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    ensureHeaders(sheet);
    // Pega todos os dados da planilha
    const data = sheet.getDataRange().getValues();

    // Se estiver vazia, retorna array vazio
    if (data.length <= 1) { // Considerando que a linha 1 é cabeçalho
        return ContentService.createTextOutput(JSON.stringify([]))
            .setMimeType(ContentService.MimeType.JSON);
    }

    // Converte linhas em objetos JSON
    const headers = data[0];
    const logs = [];

    for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const log = {};
        // Mapeia colunas baseadas no índice
        // Ordem esperada: ID, Date, Water, Coffee, Temp, Name, Grind, Notes, Ratio, Duration
        log.id = row[0];
        log.date = row[1];
        log.water = row[2];
        log.coffee = row[3];
        log.temp = row[4];
        log.coffeeName = row[5];
        log.grind = row[6];
        log.notes = row[7];
        log.ratio = row[8];
        log.duration = row[9] || 140;
        logs.push(log);
    }

    return ContentService.createTextOutput(JSON.stringify(logs))
        .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
    try {
        const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
        ensureHeaders(sheet);

        const body = JSON.parse(e.postData.contents);

        // --- LOGICA DE DELETAR ---
        if (body.action === 'delete') {
            const idToDelete = body.id;
            const data = sheet.getDataRange().getValues();
            // Procura a linha com o ID correspondente (ignorando cabeçalho)
            for (let i = 1; i < data.length; i++) {
                if (data[i][0] == idToDelete) {
                    // Deleta a linha (i + 1 porque a planilha é 1-indexed)
                    sheet.deleteRow(i + 1);
                    return ContentService.createTextOutput(JSON.stringify({ success: true, deleted: idToDelete }))
                        .setMimeType(ContentService.MimeType.JSON);
                }
            }
            return ContentService.createTextOutput(JSON.stringify({ error: 'ID not found' }))
                .setMimeType(ContentService.MimeType.JSON);
        }

        // --- LOGICA DE ATUALIZAR ---
        if (body.action === 'update') {
            const idToUpdate = body.originalId || body.id;
            const data = sheet.getDataRange().getValues();
            for (let i = 1; i < data.length; i++) {
                if (data[i][0] == idToUpdate) {
                    sheet.getRange(i + 1, 1, 1, HEADERS.length).setValues([logToRow(body)]);
                    return ContentService.createTextOutput(JSON.stringify({ success: true, updated: true, id: body.id }))
                        .setMimeType(ContentService.MimeType.JSON);
                }
            }
            return ContentService.createTextOutput(JSON.stringify({ error: 'ID not found' }))
                .setMimeType(ContentService.MimeType.JSON);
        }

        // --- LOGICA DE SALVAR (PADRÃO) ---
        // O App pode mandar um log único ou um array de logs (sync)
        let itemsToSave = [];
        if (Array.isArray(body)) {
            itemsToSave = body;
        } else {
            itemsToSave = [body];
        }

        itemsToSave.forEach(log => {
            sheet.appendRow(logToRow(log));
        });

        return ContentService.createTextOutput(JSON.stringify({ success: true }))
            .setMimeType(ContentService.MimeType.JSON);

    } catch (err) {
        return ContentService.createTextOutput(JSON.stringify({ error: err.toString() }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}
