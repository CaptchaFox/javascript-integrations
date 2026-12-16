import { request } from 'https';
import { ParseError } from './errors/ParseError';

const HOST = 'api.captchafox.com';

export type PostOptions = {
  path: string;
  body: string;
  contentType: string;
  headers?: Record<string, string>;
};

export type PostResult<T> = {
  statusCode?: number;
  body: T;
};

/**
 * Sends a POST request to the CaptchaFox API and parses the answer as JSON.
 * Rejects with a `ParseError` if the answer is not valid JSON.
 */
export function postJson<T>({
  path,
  body,
  contentType,
  headers
}: PostOptions): Promise<PostResult<T>> {
  return new Promise(function postPromise(resolve, reject) {
    const options = {
      host: HOST,
      path,
      method: 'POST',
      headers: {
        ...headers,
        'content-type': contentType,
        'content-length': Buffer.byteLength(body),
        'x-spark': `nj-${process.env.VERSION}`
      }
    };

    const apiRequest = request(options, (response) => {
      response.setEncoding('utf8');

      let responseBuffer = '';

      response
        .on('error', (error) => {
          reject(error);
        })
        .on('data', (chunk) => (responseBuffer += chunk))
        .on('end', () => {
          try {
            resolve({ statusCode: response.statusCode, body: JSON.parse(responseBuffer) });
          } catch (error) {
            if (error instanceof SyntaxError) {
              reject(
                new ParseError({
                  code: response.statusCode,
                  message: error.message,
                  body: responseBuffer
                })
              );
              return;
            }

            reject(error);
          }
        });
    });

    apiRequest.on('error', (error) => {
      reject(error);
    });
    apiRequest.write(body);
    apiRequest.end();
  });
}
