export abstract class JsonHelper {
  public static parse<T>(json: string): T {
    try {
      return JSON.parse(json);
    } catch (reason) {
      // eslint-disable-next-line no-console
      console.log('Error parsing json', json, reason);

      return json as unknown as T;
    }
  }

  public static stringify<T>(value: T): string {
    try {
      return JSON.stringify(value);
    } catch (reason) {
      // eslint-disable-next-line no-console
      console.log('Error stringifying value', value, reason);

      return value as unknown as string;
    }
  }

  public static parseOrThrow<T>(json: string): T {
    const result = this.parse<T>(json);

    return result;
  }

  public static stringifyOrThrow<T>(value: T): string {
    const result = this.stringify<T>(value);

    return result;
  }
}
