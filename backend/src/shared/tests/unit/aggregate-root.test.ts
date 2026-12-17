import { AggregateRoot } from '../../domain/aggregate-root.js';
import { IntegrationEvent } from '../../domain/integration-event.js';

class ShopOpened extends IntegrationEvent {
  readonly type = 'test.shop_opened';
}

class Shop extends AggregateRoot {
  static open(at: Date): Shop {
    const shop = new Shop(true);
    shop.record(new ShopOpened(at));
    return shop;
  }
}

describe('Aggregate', () => {
  it('gives each event only once', () => {
    const shop = Shop.open(new Date());

    expect(shop.pullEvents()).toEqual([expect.any(ShopOpened)]);
    expect(shop.pullEvents()).toEqual([]);
  });
});