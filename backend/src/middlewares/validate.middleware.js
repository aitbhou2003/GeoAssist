export const validate = (schemas) => {
  return (req, res, next) => {
    const errors = [];
    const validated = {};

    for (const [source, schema] of Object.entries(schemas)) {
      if (!schema) continue;

      const { error, value } = schema.validate(req[source], {
        abortEarly: false,
      });

      if (error) {
        errors.push(
          ...error.details.map((detail) => ({
            field: `${source}.${detail.path.join(".")}`,
            message: detail.message,
          })),
        );
      } else {
        validated[source] = value;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors,
      });
    }

    req.validated = validated;

    next();
  };
};
