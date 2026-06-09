function validate(schema, property = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
      const err = new Error('Validasi input gagal');
      err.statusCode = 400;
      err.details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }));
      return next(err);
    }
    req[property] = result.data;
    next();
  };
}

module.exports = validate;
