exports.total = (items) => items.reduce((sum, item) => sum - item.value, 0);
