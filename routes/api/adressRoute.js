const express = require("express");
const  router = express.Router();

const Address = require("../../models/address");

const { authMiddleware } = require("../../middleware/auth");
const { setDefaultAddress } = require("../../controllers/addressController");



//post
router.post("/",authMiddleware, async(req,res) =>{
    try{
        const newAddress = new Address({
            ...req.body,
            user: req.user.userId
        });
        const saved = await newAddress.save();
        res.status(201).json({
            success:true,
            message:"Address added successfully",
            address: saved
        });
    }catch(err){
        res.status(500).json({
            success:false,
            message:"Failed to add address",
            error : err.message});
    }
    console.log("🔍 req.user:", req.user);

});

//get user (logged in user)

router.get("/", authMiddleware, async (req, res) =>{
    try{
        const addresses = await Address.find({user: req.user.userId});
        // console.log("📦 Found addresses:", addresses);
        res.status(200).json({
            success:true,
            addresses
        });
    }catch(err){
        res.status(500).json({
            success:false,
            message:"Failed to fetch addresses",
            error: err.message
        });
    }
});

//put update addressusing id 

router.put("/:id", authMiddleware, async (req, res)=>{
    try{
        const updated = await Address.findOneAndUpdate(
            {_id: req.params.id, user: req.user.userId},
            req.body,
            {new:true}
        );
        if(!updated) 
            return res.status(404).json({success:false,message:"Address not found"});
        res.status(200).json(updated);
    }catch(err){
        res.status(500).json({success : false , message : " Failed to update address", error : err.message});
    }
});

// Delete address by ID
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const deletedAddress = await Address.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!deletedAddress) {
            return res.status(404).json({
                success: false,
                message: 'Address not found or not authorized to delete'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Address deleted successfully',
            address: deletedAddress
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete address',
            error: err.message
        });
    }
});

// Set an address as default
router.put("/set-default/:addressId", authMiddleware, setDefaultAddress);

module.exports = router;