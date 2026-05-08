const Address = require("../models/address");

// Set an address as default
exports.setDefaultAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const userId = req.user.userId;

    // Find all addresses of the user and unset the default flag
    await Address.updateMany({ user: userId }, { isDefault: false });

    // Set the selected address as default
    const updatedAddress = await Address.findOneAndUpdate(
      { _id: addressId, user: userId },
      { isDefault: true },
      { new: true }
    );

    if (!updatedAddress) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    res.status(200).json({ success: true, address: updatedAddress });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to set default address", error: err.message });
  }
};
