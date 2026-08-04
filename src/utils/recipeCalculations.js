export const roundCoffee = (value) => Math.round(value * 2) / 2;
export const roundWater = (value) => Math.round(value / 5) * 5;

export const changesFromWater = (value, ratio) => {
    const water = parseFloat(value);
    const currentRatio = Number(ratio) || 16;
    const changes = { water: Number.isNaN(water) ? '' : water };

    if (!Number.isNaN(water)) {
        changes.coffee = roundCoffee(water / currentRatio);
    }

    return changes;
};

export const changesFromCoffee = (value, ratio) => {
    const coffee = parseFloat(value);
    const currentRatio = Number(ratio) || 16;
    const changes = { coffee: Number.isNaN(coffee) ? '' : coffee };

    if (!Number.isNaN(coffee)) {
        changes.water = roundWater(coffee * currentRatio);
    }

    return changes;
};

export const changesFromRatio = (value, water) => {
    const ratio = parseFloat(value);
    const currentWater = Number(water);
    const changes = { ratio: Number.isNaN(ratio) ? '' : ratio };

    if (!Number.isNaN(ratio) && ratio > 0 && currentWater > 0) {
        changes.coffee = roundCoffee(currentWater / ratio);
    }

    return changes;
};
