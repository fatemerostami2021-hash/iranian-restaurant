// Pure comparison logic for the price update (easy to test without a database).
// list:   [{ code, name, price }]   the new price list (from the new printed menu)
// dishes: [{ _id, code, name, price }]   what is in the database right now
export function diffPrices(dishes, list) {
  const byCode = new Map(dishes.map((d) => [String(d.code), d]));
  const changes = [];
  const same = [];
  const missing = [];
  for (const item of list) {
    const dish = byCode.get(String(item.code));
    if (!dish) { missing.push(item); continue; }
    if (Number(dish.price) === Number(item.price)) same.push(dish);
    else changes.push({ id: dish._id, code: dish.code, name: dish.name?.en || item.name, from: dish.price, to: Number(item.price) });
  }
  const listed = new Set(list.map((i) => String(i.code)));
  const notInList = dishes.filter((d) => !listed.has(String(d.code)));
  return { changes, same, missing, notInList };
}
