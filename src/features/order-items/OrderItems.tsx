import { useId, useState } from 'react'
import { formatRubles } from '../../domain/formatRubles'
import type { OrderView } from '../../domain/order'
import styles from './OrderItems.module.css'
import { previewPhotoPosition } from './previewPhotos'

type OrderItemsProps = {
  items: OrderView['items']
}

type OrderItem = OrderView['items'][number]

const labels = {
  request: 'Вы запросили',
  offer: 'Предлагаем',
  quantity: 'Количество',
  unitPrice: 'Цена за единицу',
  lineTotal: 'Сумма',
  shipping: 'Срок отгрузки',
}

export function OrderItems({ items }: OrderItemsProps) {
  const headingId = useId()
  const tableId = useId()
  const [pendingOnly, setPendingOnly] = useState(false)
  const pendingItems = items.filter(item => item.status === 'pending')
  const visibleItems = pendingOnly ? pendingItems : items

  return (
    <section className={styles.items} aria-labelledby={headingId}>
      <div className={styles.toolbar}>
        <div>
          <h2 className={styles.heading} id={headingId}>Позиции заявки</h2>
          {items.some(item => previewPhotoPosition(item.clientName)) && (
            <p className={styles.photoNote}>Изображения для ориентира</p>
          )}
        </div>
        <div className={styles.filters} role="group" aria-label="Фильтр позиций">
          <button
            type="button"
            aria-controls={tableId}
            aria-pressed={!pendingOnly}
            onClick={() => setPendingOnly(false)}
          >
            Все <span>{items.length}</span>
          </button>
          <button
            type="button"
            aria-controls={tableId}
            aria-pressed={pendingOnly}
            onClick={() => setPendingOnly(true)}
          >
            Ожидают подбора <span>{pendingItems.length}</span>
          </button>
        </div>
      </div>

      <table className={styles.table} id={tableId} role="table" aria-labelledby={headingId}>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader" className={styles.numberColumn}>№</th>
            <th scope="col" role="columnheader" className={styles.requestColumn}>{labels.request}</th>
            <th scope="col" role="columnheader" className={styles.offerColumn}>{labels.offer}</th>
            <th scope="col" role="columnheader" className={styles.quantityColumn}>{labels.quantity}</th>
            <th scope="col" role="columnheader" className={styles.priceColumn}>{labels.unitPrice}</th>
            <th scope="col" role="columnheader" className={styles.totalColumn}>{labels.lineTotal}</th>
            <th scope="col" role="columnheader">{labels.shipping}</th>
          </tr>
        </thead>

        <tbody role="rowgroup">
          {visibleItems.map(item => <OrderItemRow item={item} key={item.id} />)}
        </tbody>
      </table>

      {pendingOnly && visibleItems.length === 0 && (
        <p className={styles.empty}>Нет позиций в ожидании подбора.</p>
      )}
    </section>
  )
}

function OrderItemRow({ item }: { item: OrderItem }) {
  const matched = item.status === 'matched'
  const backgroundPosition = previewPhotoPosition(item.clientName)

  return (
    <tr role="row">
      <th scope="row" role="rowheader" className={styles.number}>
        <span className={styles.cardOnly} aria-hidden="true">Позиция № </span>
        {item.id}
      </th>

      <td role="cell" className={styles.request}>
        <FieldLabel>{labels.request}</FieldLabel>
        <div className={styles.requestContent}>
          {backgroundPosition && (
            <span className={styles.photo} style={{ backgroundPosition }} aria-hidden="true" />
          )}
          <span>{item.clientName}</span>
        </div>
      </td>

      <td role="cell" className={styles.offer}>
        <FieldLabel>{labels.offer}</FieldLabel>
        {matched ? (
          <>
            <span className={styles.supplier}>{item.supplierName}</span>
            <span className={styles.sku}>Арт. {item.supplierSku}</span>
          </>
        ) : (
          <span className={styles.pending}>Ожидает подбора</span>
        )}
      </td>

      <td role="cell" className={styles.numeric}>
        <FieldLabel>{labels.quantity}</FieldLabel>
        <span>{item.quantity}{'\u00a0'}{item.unit}</span>
      </td>

      {matched ? (
        <>
          <td role="cell" className={styles.numeric}>
            <FieldLabel>{labels.unitPrice}</FieldLabel>
            <span>{formatRubles(item.unitPriceKopecks)}</span>
          </td>
          <td role="cell" className={styles.numeric}>
            <FieldLabel>{labels.lineTotal}</FieldLabel>
            <strong>{formatRubles(item.lineTotalKopecks)}</strong>
          </td>
          <td role="cell" className={styles.shipping}>
            <FieldLabel>{labels.shipping}</FieldLabel>
            <span>{item.shippingEta?.replace(/(\d)-(?=\d)/g, '$1–') ?? 'Срок уточняется'}</span>
          </td>
        </>
      ) : (
        <>
          <td role="cell" className={styles.missing} />
          <td role="cell" className={styles.missing} />
          <td role="cell" className={styles.missing} />
        </>
      )}
    </tr>
  )
}

function FieldLabel({ children }: { children: string }) {
  return <span aria-hidden="true" className={styles.fieldLabel}>{children}</span>
}
