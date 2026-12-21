import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

const getRequiredEnv = (key: string): string => {
  // eslint-disable-next-line security/detect-object-injection
  const value = process.env[key];

  if (value === undefined || value === '') {
    throw new Error(`${ERROR_MESSAGE.envNotSet} (key: ${key})`);
  }

  return value;
};

export default getRequiredEnv;
