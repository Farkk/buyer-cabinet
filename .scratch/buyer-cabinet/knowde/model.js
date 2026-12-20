// Учебная заявка без служебных заметок. Локальная копия нужна для открытия по file://.
const sourceOrder = {
  "number": "853933",
  "paymentStatus": "unpaid",
  "processedCount": 9,
  "totalCount": 10,
  "currency": "RUB",
  "totalKopecks": 13178600,
  "payer": {
    "name": "ООО Учебный покупатель",
    "inn": "0000000000",
    "kpp": "000000000",
    "address": "Учебный адрес, дом 0",
    "email": "buyer@example.com",
    "isFictional": true
  },
  "invoice": {
    "number": "DEMO-853933",
    "filename": "invoice-demo.pdf",
    "isTraining": true
  },
  "items": [
    {
      "id": 1,
      "clientName": "Труба НПВХ для наружной канализации SN4 Ду110, 3 м",
      "supplierName": "Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм",
      "supplierSku": "DEMO-001",
      "quantity": 8,
      "unit": "шт.",
      "unitPriceKopecks": 203800,
      "lineTotalKopecks": 1630400,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 2,
      "clientName": "Труба НПВХ SN4 Ду110, 2 м",
      "supplierName": "Труба ПВХ для наружной канализации DN110 SN4, 2000 мм",
      "supplierSku": "DEMO-002",
      "quantity": 32,
      "unit": "шт.",
      "unitPriceKopecks": 90500,
      "lineTotalKopecks": 2896000,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 3,
      "clientName": "Отвод DN110 45°",
      "supplierName": "Отвод ПВХ для наружной канализации DN110, 45°",
      "supplierSku": "DEMO-003",
      "quantity": 12,
      "unit": "шт.",
      "unitPriceKopecks": 41000,
      "lineTotalKopecks": 492000,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 4,
      "clientName": "Отвод DN110 87°",
      "supplierName": "Отвод ПВХ для наружной канализации DN110, 87°",
      "supplierSku": "DEMO-004",
      "quantity": 10,
      "unit": "шт.",
      "unitPriceKopecks": 45500,
      "lineTotalKopecks": 455000,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 5,
      "clientName": "Тройник DN110 45°",
      "supplierName": "Тройник ПВХ для наружной канализации DN110, 45°",
      "supplierSku": "DEMO-005",
      "quantity": 6,
      "unit": "шт.",
      "unitPriceKopecks": 98000,
      "lineTotalKopecks": 588000,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 6,
      "clientName": "Муфта DN110",
      "supplierName": "Муфта ПВХ соединительная для наружной канализации DN110",
      "supplierSku": "DEMO-006",
      "quantity": 14,
      "unit": "шт.",
      "unitPriceKopecks": 26500,
      "lineTotalKopecks": 371000,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 7,
      "clientName": "Заглушка DN110",
      "supplierName": "Заглушка ПВХ для наружной канализации DN110",
      "supplierSku": "DEMO-007",
      "quantity": 8,
      "unit": "шт.",
      "unitPriceKopecks": 19000,
      "lineTotalKopecks": 152000,
      "shippingEta": "2-3 рабочих дня после оплаты",
      "status": "matched"
    },
    {
      "id": 8,
      "clientName": "Труба DN160, 3 м",
      "supplierName": "Труба ПВХ для наружной канализации DN160 SN4, 3000 мм",
      "supplierSku": "DEMO-008",
      "quantity": 10,
      "unit": "шт.",
      "unitPriceKopecks": 487000,
      "lineTotalKopecks": 4870000,
      "shippingEta": "5-7 рабочих дней после оплаты",
      "status": "matched"
    },
    {
      "id": 9,
      "clientName": "Клапан обратный DN110",
      "supplierName": "Клапан обратный канализационный DN110",
      "supplierSku": "DEMO-009",
      "quantity": 2,
      "unit": "шт.",
      "unitPriceKopecks": 862100,
      "lineTotalKopecks": 1724200,
      "shippingEta": "5-7 рабочих дней после оплаты",
      "status": "matched"
    },
    {
      "id": 10,
      "clientName": "Тройник DN160/110 45°",
      "supplierName": null,
      "supplierSku": null,
      "quantity": 4,
      "unit": "шт.",
      "unitPriceKopecks": null,
      "lineTotalKopecks": null,
      "shippingEta": null,
      "status": "pending"
    }
  ]
};

const stages = [
  'Заявка получена', 'Подбираем товары', 'Часть предложения готова', 'Подбор завершён'
];

const scenarios = {
  received: {
    step: 0, count: 0,
    intro: 'Мы получили заявку. Можно сверить состав и реквизиты.',
    note: 'Пока от вас ничего не требуется.',
    description: 'Когда выставим счёт, его можно будет скачать здесь.'
  },
  matching: {
    step: 1, count: 4,
    intro: 'Уточняем цены и сроки у поставщиков.',
    note: 'Дождитесь предложения. Пока от вас ничего не требуется.',
    description: 'В сумму вошли первые четыре позиции. Итог может измениться после подбора остальных товаров.'
  },
  current: {
    step: 2, count: 9,
    intro: 'Можно сверить товары и скачать счёт.',
    note: 'Ваше участие пока не требуется.',
    description: 'В счёт вошли 9 позиций. Тройник DN160/110 45° пока подбираем. Если добавим его, изменится только сумма предложения.'
  }
};

function money(kopecks) {
  const decimals = kopecks % 100 ? 2 : 0;
  return (kopecks / 100).toLocaleString('ru-RU', {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: 'always'
  }) + ' ₽';
}

function requireValid(value) {
  if (!value) throw new Error('Проверьте данные заявки');
}

function prepareOrder(data, mode) {
  const scenario = scenarios[mode];
  const items = data.items;
  requireValid(data.number === '853933' && data.currency === 'RUB');
  requireValid(data.totalCount === 10 && data.totalCount === items.length);
  requireValid(data.processedCount === scenarios.current.count && data.paymentStatus === 'unpaid');
  requireValid(data.invoice.number === 'DEMO-853933' && data.invoice.filename === 'invoice-demo.pdf');
  let fullAmount = 0;
  let amount = 0;
  const rows = items.map((item, index) => {
    const {id, clientName, quantity, unit, supplierSku, supplierName, lineTotalKopecks, unitPriceKopecks} = item;
    requireValid(id === index + 1 && clientName && unit && Number.isSafeInteger(quantity) && quantity > 0);
    if (index < data.processedCount) {
      requireValid(item.status === 'matched' && supplierSku && supplierName);
      requireValid(Number.isSafeInteger(unitPriceKopecks) && unitPriceKopecks > 0);
      requireValid(Number.isSafeInteger(lineTotalKopecks) && unitPriceKopecks * quantity === lineTotalKopecks);
      fullAmount += lineTotalKopecks;
    } else {
      requireValid(item.status === 'pending' && [supplierSku, supplierName, lineTotalKopecks, unitPriceKopecks, item.shippingEta].every(v => v == null));
    }
    if (index >= scenario.count) return {id, clientName, quantity, unit, status: 'pending'};
    amount += lineTotalKopecks;
    return {...item};
  });
  requireValid(fullAmount === data.totalKopecks);
  return {
    ...scenario, rows, amount: scenario.count ? amount : null, waiting: rows.length - scenario.count,
    invoice: mode === 'current' ? {...data.invoice, paid: false} : null
  };
}

// Специально отложенный ответ позволяет проверить смену сценария во время загрузки.
function loadOrder(mode, simulation, signal) {
  const delay = simulation === 'loading' ? 3500 : simulation === 'error' ? 350 : 0;
  if (!delay) return Promise.resolve(prepareOrder(sourceOrder, mode));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (simulation === 'error') return reject(new Error('Ошибка загрузки'));
      try { resolve(prepareOrder(sourceOrder, mode)); } catch (error) { reject(error); }
    }, delay);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, {once: true});
  });
}
