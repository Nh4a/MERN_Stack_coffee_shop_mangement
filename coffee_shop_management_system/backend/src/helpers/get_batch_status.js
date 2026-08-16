const get_batch_status = (batch) => {
  if (batch.qty === 0) {
    return "Depleted";
  }

  if (!batch.expireAt) {
    return "Active";
  }

  const today = new Date();
  const expireDate = new Date(batch.expireAt);

  if (expireDate < today) {
    return "Expired";
  }

  const diffInDays = Math.ceil((expireDate - today) / (1000 * 60 * 60 * 24));

  if (diffInDays <= 7) {
    return "Near Expiry";
  }

  return "Active";
};

module.exports = get_batch_status;
