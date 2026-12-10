/**
 * Доступность «аккордеонов» (раскрывающихся блоков).
 *
 * В вёрстке заголовок аккордеона — это `div.accordion-row__up`, а обработчик
 * клика висит либо на нём (`ElectricChargingStations`, `Disconnect`, `Filial`),
 * либо на родителе `div.accordion-row` (`CustomerService`, `ElectricityAccounting`,
 * `ConsolidationOfElectric`). Поэтому клавиатурный обработчик не дублирует логику,
 * а вызывает click() — дальше срабатывает тот же код, что и для мыши.
 */
export function handleActivationKey(event) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  event.currentTarget.click();
}

export default handleActivationKey;
