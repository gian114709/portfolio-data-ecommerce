"""Demo reproducible: datos sintéticos -> CSV -> SQLite -> JSON para el dashboard.
No lee servicios externos ni archivos del usuario. Python 3, sin dependencias.
"""
import csv
import json
import random
import sqlite3
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PRODUCTS = [('P01', 'Lámpara Nova', 'Hogar', 42), ('P02', 'Organizador Atlas', 'Hogar', 25), ('P03', 'Auriculares Orbit', 'Tecnología', 68), ('P04', 'Teclado Loop', 'Tecnología', 79), ('P05', 'Mochila Norte', 'Accesorios', 55), ('P06', 'Botella Brisa', 'Accesorios', 19)]

def generate():
    rng = random.Random(20261207)
    rows = []
    for day in range(181):
        current = date(2026, 1, 1) + timedelta(days=day)
        for _ in range(rng.randint(7, 18)):
            sku, product, category, price = rng.choice(PRODUCTS)
            qty = rng.randint(1, 3)
            country = rng.choice(['Argentina', 'Chile', 'México', 'Colombia'])
            channel = rng.choice(['Marketplace', 'Tienda online', 'Venta directa'])
            status = 'Cancelada' if rng.random() < .075 else 'Completada'
            gross = price * qty * 100
            discount = round(gross * rng.choice([0, 0, .05, .10]))
            net = gross - discount
            cost = round(gross * rng.uniform(.42, .61))
            fee = round(net * {'Marketplace': .15, 'Tienda online': .05, 'Venta directa': .02}[channel])
            shipping = rng.randint(200, 650)
            rows.append(dict(order_id=f'DEMO-{len(rows)+1:05}', date=current.isoformat(), country=country, channel=channel, sku=sku, product=product, category=category, units=qty, status=status, gross_cents=gross, discount_cents=discount, net_cents=net, cost_cents=cost, fee_cents=fee, shipping_cents=shipping, contribution_cents=net-cost-fee-shipping))
    return rows

def main():
    rows = generate()
    out = ROOT / 'dist' / 'data'
    out.mkdir(parents=True, exist_ok=True)
    with (out / 'ventas-demo.csv').open('w', newline='', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    db = sqlite3.connect(ROOT / 'ventas-demo.sqlite')
    db.execute('DROP TABLE IF EXISTS sales')
    integers = {'units', 'gross_cents', 'discount_cents', 'net_cents', 'cost_cents', 'fee_cents', 'shipping_cents', 'contribution_cents'}
    db.execute('CREATE TABLE sales (' + ','.join(f'{k} {"INTEGER" if k in integers else "TEXT"}' + (' PRIMARY KEY' if k == 'order_id' else '') for k in rows[0]) + ')')
    db.executemany('INSERT INTO sales VALUES (' + ','.join('?' for _ in rows[0]) + ')', [tuple(r.values()) for r in rows])
    db.commit()
    totals = db.execute("SELECT COUNT(*), SUM(net_cents), SUM(contribution_cents) FROM sales WHERE status='Completada'").fetchone()
    assert len({r['order_id'] for r in rows}) == len(rows)
    assert totals[1] == sum(r['net_cents'] for r in rows if r['status'] == 'Completada')
    assert all(r['contribution_cents'] == r['net_cents']-r['cost_cents']-r['fee_cents']-r['shipping_cents'] for r in rows)
    payload = {'synthetic': True, 'currency': 'USD', 'note': 'Todos los precios se generan directamente en USD de demostración. No son conversiones de monedas locales.', 'rows': rows, 'checks': {'unique_orders': True, 'sql_reconciled': True, 'margin_reconciled': True}, 'totals': {'completed_orders': totals[0], 'net_cents': totals[1], 'contribution_cents': totals[2]}}
    (out / 'sales.json').write_text(json.dumps(payload, ensure_ascii=False), encoding='utf-8')
    db.close()
    print(f'OK: {len(rows)} pedidos sintéticos; {totals[0]} completados. Totales SQL y reglas de margen conciliados.')

if __name__ == '__main__':
    main()
