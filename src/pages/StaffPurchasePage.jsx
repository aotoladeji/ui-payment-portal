import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initializeRemitaPayment } from "../api/paymentApi";

const PRICES = {
  Lanyard: 2500,
  "ID Card": 6500,
  "ID Card Renewal": 4500,
};

const RENEWAL_DOCUMENTS = {
  Damage: "Upload evidence of the damaged staff ID card.",
  Loss: "Upload police report and affidavit.",
  Promotion: "Upload promotion letter.",
};

function StaffPurchasePage() {
  const navigate = useNavigate();
  const { verifiedUser, clearVerifiedUser } = useAuth();
  const [product, setProduct] = useState("Lanyard");
  const [cardMode, setCardMode] = useState("New");
  const [renewalReason, setRenewalReason] = useState("Damage");
  const [paid, setPaid] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");

  // Get email and phone from verified user profile
  const userEmail = verifiedUser?.profile?.email || "";
  const userPhone = verifiedUser?.profile?.phone || "";

  const amount = useMemo(() => {
    if (product === "Lanyard") {
      return PRICES.Lanyard;
    }
    return cardMode === "Renewal" ? PRICES["ID Card Renewal"] : PRICES["ID Card"];
  }, [product, cardMode]);

  const handlePay = async () => {
    if (!userEmail || !userPhone) {
      alert("Your email or phone number is missing from the records. Please contact the administrator.");
      return;
    }

    setIsProcessing(true);
    try {
      const productDesc = product === "Lanyard" ? "Staff Lanyard" : `Staff ID Card (${cardMode})`;
      const renewalSuffix =
        product === "ID Card" && cardMode === "Renewal" ? ` - Reason: ${renewalReason}` : "";
      const paymentData = {
        amount: amount,
        email: userEmail,
        name: verifiedUser?.profile?.name || "Staff",
        phone: userPhone,
        idNumber: verifiedUser?.profile?.pfNumber || verifiedUser?.id,
        userType: "staff",
        productType: product === "Lanyard" ? "lanyard" : "id_card",
        cardMode: product === "ID Card" ? cardMode.toLowerCase() : null,
        renewalReason: product === "ID Card" && cardMode === "Renewal" ? renewalReason.toLowerCase() : null,
        description: `UI ${productDesc}${renewalSuffix} - ${verifiedUser?.profile?.pfNumber}`,
      };

      const response = await initializeRemitaPayment(paymentData);

      if (response.success) {
        setPaymentReference(response.rrr);
        
        // If backend provides payment URL, redirect to Remita
        if (response.paymentUrl) {
          window.location.href = response.paymentUrl;
        } else {
          // Mock success for development
          setPaid(true);
          alert(`Payment initialized!\nRRR: ${response.rrr}\n\nNote: Backend API integration pending for live Remita payment.`);
        }
      } else {
        alert("Payment initialization failed. Please try again.");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("An error occurred during payment. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const logout = () => {
    clearVerifiedUser();
    navigate("/");
  };

  return (
    <section className="two-column">
      <article className="panel">
        <p className="eyebrow">Staff purchase</p>
        <h2>Lanyard and ID processing</h2>

        <div style={{ marginBottom: "20px", padding: "16px", background: "#f6f8fc", borderRadius: "10px" }}>
          <h3 style={{ margin: "0 0 12px 0", color: "var(--ui-blue)" }}>Verified Staff Information</h3>
          <p style={{ margin: "4px 0" }}><strong>Name:</strong> {verifiedUser?.profile?.name || "N/A"}</p>
          <p style={{ margin: "4px 0" }}><strong>PF Number:</strong> {verifiedUser?.profile?.pfNumber || verifiedUser?.id}</p>
          <p style={{ margin: "4px 0" }}><strong>Department:</strong> {verifiedUser?.profile?.department || "N/A"}</p>
          <p style={{ margin: "4px 0" }}><strong>Designation:</strong> {verifiedUser?.profile?.designation || "N/A"}</p>
          <p style={{ margin: "4px 0" }}><strong>Email:</strong> {userEmail || "Not provided"}</p>
          <p style={{ margin: "4px 0" }}><strong>Phone:</strong> {userPhone || "Not provided"}</p>
        </div>

        <label>
          Purchase type
          <select value={product} onChange={(event) => setProduct(event.target.value)}>
            <option value="Lanyard">Lanyard</option>
            <option value="ID Card">ID Card</option>
          </select>
        </label>

        {product === "ID Card" && (
          <label>
            Card mode
            <select value={cardMode} onChange={(event) => setCardMode(event.target.value)}>
              <option>New</option>
              <option>Renewal</option>
            </select>
          </label>
        )}

        {product === "ID Card" && cardMode === "Renewal" && (
          <>
            <label>
              Reason for renewal
              <select value={renewalReason} onChange={(event) => setRenewalReason(event.target.value)}>
                <option>Damage</option>
                <option>Loss</option>
                <option>Promotion</option>
              </select>
            </label>

            <label>
              Supporting document
              <input type="file" />
            </label>

            <div className="notice-box">
              <strong>Document required:</strong> {RENEWAL_DOCUMENTS[renewalReason]}
            </div>
          </>
        )}

        <div className="product-row">
          <span>Amount</span>
          <strong>
            {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(
              amount,
            )}
          </strong>
        </div>

        <button 
          className="primary-action" 
          onClick={handlePay} 
          type="button"
          disabled={isProcessing}
        >
          {isProcessing ? "Processing..." : "Proceed to Pay with Remita"}
        </button>
        <button className="ghost-action" onClick={logout} type="button">
          Logout
        </button>
      </article>

      <aside className="panel panel-soft success-panel">
        <h3>Payment Summary</h3>
        <p><strong>Product:</strong> {product === "Lanyard" ? "Staff Lanyard" : `Staff ID Card (${cardMode})`}</p>
        {product === "ID Card" && cardMode === "Renewal" && (
          <p><strong>Renewal reason:</strong> {renewalReason}</p>
        )}
        <p><strong>Amount:</strong> ₦{amount.toLocaleString()}</p>

        {paid && paymentReference ? (
          <div className="pickup-ticket">
            <span>Payment Status</span>
            <strong>Initialized</strong>
            <small>RRR: {paymentReference}</small>
            <small style={{ marginTop: "8px" }}>
              {product === "Lanyard" 
                ? "Your lanyard will be ready for pickup after payment confirmation."
                : "Your ID card will be processed after payment confirmation."}
            </small>
          </div>
        ) : (
          <p style={{ marginTop: "16px", color: "var(--muted)" }}>
            Complete your payment through Remita secure payment gateway.
          </p>
        )}
      </aside>
    </section>
  );
}

export default StaffPurchasePage;
