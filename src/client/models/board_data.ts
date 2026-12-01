export class BoardData {
  readonly width: number;
  readonly height: number;
  readonly colors: readonly number[];
  private readonly mutableCoordinateColors: number[][];

  constructor(
    width: number,
    height: number,
    colors: readonly number[],
    coordinateColors?: readonly (readonly number[])[]
  ) {
    if (!Number.isInteger(width) || width < 1) {
      throw new RangeError('Board width must be a positive integer');
    }
    if (!Number.isInteger(height) || height < 1) {
      throw new RangeError('Board height must be a positive integer');
    }
    if (colors.length === 0) {
      throw new RangeError('Board must have at least one color');
    }

    this.width = width;
    this.height = height;
    this.colors = [...colors];
    if (coordinateColors) {
      if (coordinateColors.length !== height) {
        throw new RangeError('Board color data height does not match the board');
      }

      this.mutableCoordinateColors = coordinateColors.map((row) => {
        if (row.length !== width) {
          throw new RangeError('Board color data width does not match the board');
        }
        if (row.some((color) => !this.colors.includes(color))) {
          throw new RangeError('Board color data contains a color outside its palette');
        }
        return [...row];
      });
    } else {
      this.mutableCoordinateColors = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => this.getRandomColor())
      );
    }
  }

  get coordinateColors(): readonly (readonly number[])[] {
    return this.mutableCoordinateColors;
  }

  getColorAt(column: number, row: number): number {
    if (
      !Number.isInteger(column) ||
      column < 0 ||
      column >= this.width ||
      !Number.isInteger(row) ||
      row < 0 ||
      row >= this.height
    ) {
      throw new RangeError('Board coordinate is out of bounds');
    }

    const color = this.mutableCoordinateColors[row]?.[column];
    if (color === undefined) {
      throw new Error('Board color data is missing for the requested coordinate');
    }

    return color;
  }

  shiftRow(row: number, amount: number): void {
    this.validateIndex(row, this.height, 'row');
    const shift = this.normalizeShift(amount, this.width);
    const currentRow = this.mutableCoordinateColors[row];
    if (!currentRow) {
      throw new Error('Board color data is missing for the requested row');
    }

    const previousColors = [...currentRow];
    for (let column = 0; column < this.width; column += 1) {
      const color = previousColors[column];
      if (color === undefined) {
        throw new Error('Board color data is incomplete for the requested row');
      }

      currentRow[(column + shift) % this.width] = color;
    }
  }

  shiftColumn(column: number, amount: number): void {
    this.validateIndex(column, this.width, 'column');
    const shift = this.normalizeShift(amount, this.height);
    const previousColors = Array.from({ length: this.height }, (_, row) =>
      this.getColorAt(column, row)
    );

    for (let row = 0; row < this.height; row += 1) {
      const color = previousColors[row];
      const destinationRow = this.mutableCoordinateColors[
        (row + shift) % this.height
      ];
      if (color === undefined || !destinationRow) {
        throw new Error('Board color data is incomplete for the requested column');
      }

      destinationRow[column] = color;
    }
  }

  hasSameCoordinateColors(other: BoardData): boolean {
    if (this.width !== other.width || this.height !== other.height) {
      return false;
    }

    return this.coordinateColors.every((row, rowIndex) =>
      row.every(
        (color, columnIndex) =>
          color === other.coordinateColors[rowIndex]?.[columnIndex]
      )
    );
  }

  shuffledCopy(): BoardData {
    const originalColors = this.mutableCoordinateColors.flat();
    const shuffledColors = [...originalColors];

    for (let index = shuffledColors.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      const currentColor = shuffledColors[index];
      const swapColor = shuffledColors[swapIndex];
      if (currentColor === undefined || swapColor === undefined) {
        throw new Error('Board color data is incomplete');
      }

      shuffledColors[index] = swapColor;
      shuffledColors[swapIndex] = currentColor;
    }

    if (shuffledColors.every((color, index) => color === originalColors[index])) {
      const differentIndex = shuffledColors.findIndex(
        (color) => color !== shuffledColors[0]
      );
      if (differentIndex > 0) {
        const firstColor = shuffledColors[0];
        const differentColor = shuffledColors[differentIndex];
        if (firstColor === undefined || differentColor === undefined) {
          throw new Error('Board color data is incomplete');
        }

        shuffledColors[0] = differentColor;
        shuffledColors[differentIndex] = firstColor;
      }
    }

    const shuffledCoordinateColors = Array.from(
      { length: this.height },
      (_, row) => shuffledColors.slice(row * this.width, (row + 1) * this.width)
    );

    return new BoardData(
      this.width,
      this.height,
      this.colors,
      shuffledCoordinateColors
    );
  }

  private validateIndex(index: number, length: number, name: string): void {
    if (!Number.isInteger(index) || index < 0 || index >= length) {
      throw new RangeError(`Board ${name} is out of bounds`);
    }
  }

  private normalizeShift(amount: number, length: number): number {
    if (!Number.isInteger(amount)) {
      throw new RangeError('Board shift amount must be an integer');
    }

    return ((amount % length) + length) % length;
  }

  private getRandomColor(): number {
    const color = this.colors[Math.floor(Math.random() * this.colors.length)];
    if (color === undefined) {
      throw new Error('Cannot choose a color from an empty palette');
    }

    return color;
  }
}
