import { useId } from 'react'
import { formatRubles } from '../../domain/formatRubles'
import type { OrderView } from '../../domain/order'
import styles from './OrderItems.module.css'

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

  return (
    <section className={styles.items} aria-labelledby={headingId}>
      <h2 className={styles.heading} id={headingId}>Позиции заявки</h2>

      <table className={styles.table} role="table" aria-labelledby={headingId}>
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
          {items.map(item => <OrderItemRow item={item} key={item.id} />)}
        </tbody>
      </table>
    </section>
  )
}

function OrderItemRow({ item }: { item: OrderItem }) {
  const matched = item.status === 'matched'

  return (
    <tr role="row">
      <th scope="row" role="rowheader" className={styles.number}>
        <span className={styles.cardOnly} aria-hidden="true">Позиция № </span>
        {item.id}
      </th>

      <td role="cell" className={styles.request}>
        <FieldLabel>{labels.request}</FieldLabel>
        <span>{item.clientName}</span>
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
