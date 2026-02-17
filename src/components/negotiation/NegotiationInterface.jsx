import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Send,
  Loader2,
  ArrowRight,
  Brain,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";
import { negotiationAPI, ordersAPI } from "../../services/api";
import { formatCurrency } from "../../utils/helpers";
import Button from "../common/Button";
import { Card, CardContent } from "../common/Card";
import AiExplanationModal from "./AiExplanationModal";
import AiExplainabilityPanel from "./AiExplainabilityPanel";
import AiConfidenceIndicator from "./AiConfidenceIndicator";
import DecisionComparisonCard from "./DecisionComparisonCard";
import DecisionModeToggle from "./DecisionModeToggle";
import CounterOfferCard from "./CounterOfferCard";

const NegotiationInterface = ({
  productId,
  originalPrice,
  onNegotiationUpdate,
}) => {
  const navigate = useNavigate();
  const [negotiation, setNegotiation] = useState(null);
  const [ruleDecision, setRuleDecision] = useState(null);
  const [aiDecision, setAiDecision] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [acceptingCounter, setAcceptingCounter] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [showAiModal, setShowAiModal] = useState(false);
  const [decisionMode, setDecisionMode] = useState("AI");
  const [showComparison, setShowComparison] = useState(false);
  const [comparingDecisions, setComparingDecisions] = useState(false);

  const handleSubmitOffer = async (e, customAmount = null) => {
    if (e) e.preventDefault();

    const amount = customAmount || parseFloat(offerAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (originalPrice > 0 && amount >= originalPrice) {
      toast.error("Your offer should be less than the list price");
      return;
    }

    try {
      setSubmitting(true);

      const response = await negotiationAPI.submitOffer(productId, amount, decisionMode);
      const negotiationData = response.data?.data || response.data;

      // Build metadata for AI Explainability Panel
      const metadata = {
        basePrice: originalPrice,
        offeredPrice: amount,
        priceRatio: originalPrice > 0 ? amount / originalPrice : 0,
        trustScore: negotiationData.trustScore || negotiationData.metadata?.trustScore,
        attemptNumber: negotiationData.attemptNumber || 1,
        ...negotiationData.metadata
      };

      const enrichedData = {
        ...negotiationData,
        productId: productId,
        offeredPrice: amount,
        confidence: negotiationData.confidence || calculateConfidence(negotiationData),
        metadata: metadata,
      };

      setNegotiation(enrichedData);
      
      if (decisionMode === 'AI') {
        setAiDecision(enrichedData);
      } else {
        setRuleDecision(enrichedData);
      }

      setOfferAmount("");

      // Toast based on status
      if (negotiationData.status === "ACCEPTED") {
        toast.success("🎉 Offer accepted!");
      } else if (negotiationData.status === "REJECTED") {
        toast.error(negotiationData.message || "Offer rejected. Try a higher amount.");
      } else if (negotiationData.status === "COUNTERED" || negotiationData.status === "COUNTER") {
        toast.info("💡 AI has a counter offer for you!");
      } else {
        toast.success("Offer submitted!");
      }

      if (onNegotiationUpdate) {
        onNegotiationUpdate(enrichedData);
      }
    } catch (err) {
      console.error("Failed to submit offer:", err);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || "Failed to submit offer";
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle accepting counter offer
  const handleAcceptCounter = async (counterPrice) => {
    try {
      setAcceptingCounter(true);

      const response = await ordersAPI.checkout(productId);
      const orderData = response.data?.data || response.data;
      const orderId = orderData?.orderId || orderData?.id;

      if (orderId) {
        toast.success("🎉 Counter offer accepted! Proceeding to payment...");
        navigate(`/payment/${orderId}`, {
          state: {
            order: orderData,
            finalPrice: counterPrice,
            productId: orderData.productId || productId,
            acceptedCounter: true,
          },
        });
      } else {
        toast.error("Failed to create order");
      }
    } catch (err) {
      console.error("Failed to accept counter:", err);
      const errorMsg = err.response?.data?.message || "Failed to accept counter offer";
      toast.error(errorMsg);
    } finally {
      setAcceptingCounter(false);
    }
  };

  // Handle trying another offer after counter
  const handleTryAnotherOffer = (newAmount) => {
    handleSubmitOffer(null, newAmount);
  };

  // Compare both decisions
  const handleCompareDecisions = async () => {
    if (!negotiation?.offeredPrice) return;

    try {
      setComparingDecisions(true);
      const amount = negotiation.offeredPrice;

      const [ruleResponse, aiResponse] = await Promise.all([
        negotiationAPI.submitOffer(productId, amount, 'RULE').catch(() => null),
        negotiationAPI.submitOffer(productId, amount, 'AI').catch(() => null),
      ]);

      if (ruleResponse) {
        const ruleData = ruleResponse.data?.data || ruleResponse.data;
        setRuleDecision({ ...ruleData, offeredPrice: amount });
      }

      if (aiResponse) {
        const aiData = aiResponse.data?.data || aiResponse.data;
        setAiDecision({
          ...aiData,
          offeredPrice: amount,
          confidence: aiData.confidence || calculateConfidence(aiData),
        });
      }

      setShowComparison(true);
    } catch (err) {
      console.error("Failed to compare decisions:", err);
      toast.error("Failed to compare decisions");
    } finally {
      setComparingDecisions(false);
    }
  };

  const calculateConfidence = (data) => {
    if (data.status === "ACCEPTED") return 0.92;
    if (data.status === "REJECTED") return 0.88;
    if (data.status === "COUNTERED" || data.status === "COUNTER") return 0.78;
    return 0.75;
  };

  const handleProceedToCheckout = async () => {
    try {
      setCheckoutLoading(true);

      const response = await ordersAPI.checkout(productId);
      const orderData = response.data?.data || response.data;
      const orderId = orderData?.orderId || orderData?.id;

      if (orderId) {
        toast.success("Order created! Proceeding to payment...");
        navigate(`/payment/${orderId}`, {
          state: {
            order: orderData,
            finalPrice: orderData.finalPrice || negotiation?.finalPrice || negotiation?.offeredPrice,
            productId: orderData.productId || productId,
          },
        });
      } else {
        toast.error("Failed to create order");
      }
    } catch (err) {
      console.error("Failed to create order:", err);
      const errorMsg = err.response?.data?.message || "Failed to proceed to checkout";
      toast.error(errorMsg);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleModeChange = (newMode) => {
    setDecisionMode(newMode);
  };

  const getStatus = () => {
    if (!negotiation) return null;
    return negotiation.status || negotiation.negotiationStatus;
  };

  const getFinalPrice = () => {
    return (
      negotiation?.finalPrice ||
      negotiation?.acceptedPrice ||
      negotiation?.counterPrice ||
      negotiation?.offeredPrice ||
      0
    );
  };

  const status = getStatus();

  // Render based on negotiation status
  if (negotiation) {
    const finalPrice = getFinalPrice();
    const savings = originalPrice > 0 && finalPrice > 0 ? originalPrice - finalPrice : 0;

    // ========== COUNTER OFFER ==========
    if (status === "COUNTERED" || status === "COUNTER") {
      const counterPrice = negotiation.counterPrice || negotiation.finalPrice || negotiation.suggestedPrice;
      
      return (
        <div className="space-y-4">
          <CounterOfferCard
            userOffer={negotiation.offeredPrice}
            counterPrice={counterPrice}
            confidence={negotiation.confidence}
            message={negotiation.message}
            attemptNumber={negotiation.attemptNumber || 1}
            onAcceptCounter={handleAcceptCounter}
            onTryAnother={handleTryAnotherOffer}
            isAccepting={acceptingCounter}
            isSubmitting={submitting}
          />

          {/* AI Confidence Indicator - Dual Metrics Display */}
          {decisionMode === "AI" && (
            <AiConfidenceIndicator
              confidence={negotiation.confidence}
              basePrice={originalPrice}
              offeredPrice={negotiation.offeredPrice}
              decision="COUNTER"
              counterPrice={counterPrice}
              showDetails={true}
              size="md"
              variant="full"
            />
          )}

          {/* AI Explainability Panel - Only shows when decisionMode === "AI" */}
          <AiExplainabilityPanel
            decision={status}
            confidence={negotiation.confidence}
            explanation={negotiation.message || negotiation.decisionReason}
            metadata={negotiation.metadata}
            decisionMode={decisionMode}
          />

          {/* Compare Decisions */}
          {!showComparison && (
            <button
              onClick={handleCompareDecisions}
              disabled={comparingDecisions}
              className="flex items-center gap-2 text-sm text-violet-600 dark:text-violet-400 
                       hover:text-violet-700 dark:hover:text-violet-300 transition-colors mx-auto"
            >
              {comparingDecisions ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              Compare AI vs Rule Decision
            </button>
          )}

          {showComparison && (ruleDecision || aiDecision) && (
            <DecisionComparisonCard
              ruleDecision={ruleDecision}
              aiDecision={aiDecision}
              showComparison={true}
            />
          )}

          <AiExplanationModal
            isOpen={showAiModal}
            onClose={() => setShowAiModal(false)}
            decision={status}
            explanation={negotiation.message}
            confidence={negotiation.confidence}
            finalPrice={counterPrice}
            attemptNumber={negotiation.attemptNumber}
          />
        </div>
      );
    }

    // ========== ACCEPTED ==========
    if (status === "ACCEPTED") {
      return (
        <div className="space-y-4">
          <Card className="border-2 border-emerald-500/50">
            <CardContent className="py-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-emerald-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-emerald-500 mb-1">
                    🎉 Offer Accepted!
                  </h3>
                  <p className="text-2xl font-bold text-primary-900 dark:text-surface-100 mb-1">
                    {formatCurrency(finalPrice)}
                  </p>
                  {savings > 0 && (
                    <p className="text-sm text-surface-500 mb-2">
                      You saved {formatCurrency(savings)}!
                    </p>
                  )}
                  {negotiation.message && (
                    <p className="text-sm text-surface-500 mb-4">
                      {negotiation.message}
                    </p>
                  )}
                  
                  <Button
                    onClick={handleProceedToCheckout}
                    className="w-full sm:w-auto"
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Order...
                      </>
                    ) : (
                      <>
                        Proceed to Checkout
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Confidence Indicator - Compact for Accepted */}
          {decisionMode === "AI" && (
            <AiConfidenceIndicator
              confidence={negotiation.confidence}
              basePrice={originalPrice}
              offeredPrice={negotiation.offeredPrice || finalPrice}
              decision="ACCEPTED"
              showDetails={true}
              size="md"
              variant="compact"
            />
          )}

          {/* AI Explainability Panel - Only shows when decisionMode === "AI" */}
          <AiExplainabilityPanel
            decision={status}
            confidence={negotiation.confidence}
            explanation={negotiation.message || negotiation.decisionReason}
            metadata={negotiation.metadata}
            decisionMode={decisionMode}
          />

          {/* Compare Decisions */}
          {!showComparison && (
            <button
              onClick={handleCompareDecisions}
              disabled={comparingDecisions}
              className="flex items-center gap-2 text-sm text-violet-600 dark:text-violet-400 
                       hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
            >
              {comparingDecisions ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              Compare AI vs Rule Decision
            </button>
          )}

          {showComparison && (ruleDecision || aiDecision) && (
            <DecisionComparisonCard
              ruleDecision={ruleDecision}
              aiDecision={aiDecision}
              showComparison={true}
            />
          )}

          <AiExplanationModal
            isOpen={showAiModal}
            onClose={() => setShowAiModal(false)}
            decision={status}
            explanation={negotiation.message}
            confidence={negotiation.confidence}
            finalPrice={finalPrice}
            attemptNumber={negotiation.attemptNumber}
          />
        </div>
      );
    }

    // ========== REJECTED ==========
    if (status === "REJECTED") {
      return (
        <div className="space-y-4">
          <Card className="border-2 border-rose-500/50">
            <CardContent className="py-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-rose-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <XCircle className="w-6 h-6 text-rose-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-rose-500 mb-1">
                    Offer Rejected
                  </h3>
                  <p className="text-sm text-surface-500 mb-2">
                    Your offer of {formatCurrency(negotiation.offeredPrice)} was not accepted.
                  </p>
                  {negotiation.message && (
                    <p className="text-sm text-surface-500 mb-4">
                      {negotiation.message}
                    </p>
                  )}

                  <div className="border-t border-surface-200 dark:border-primary-700 pt-4 mt-4">
                    <p className="text-sm text-surface-500 mb-3">Try a higher offer:</p>
                    
                    <div className="mb-4">
                      <DecisionModeToggle
                        mode={decisionMode}
                        onChange={handleModeChange}
                        disabled={submitting}
                      />
                    </div>

                    <form onSubmit={handleSubmitOffer} className="flex gap-2">
                      <div className="relative flex-1">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={offerAmount}
                          onChange={(e) => setOfferAmount(e.target.value)}
                          placeholder="Try a higher offer"
                          className="input-field pl-10"
                          disabled={submitting}
                        />
                      </div>
                      <Button type="submit" disabled={submitting || !offerAmount}>
                        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Try Again"}
                      </Button>
                    </form>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Confidence Indicator - Full display for Rejected to explain why */}
          {decisionMode === "AI" && (
            <AiConfidenceIndicator
              confidence={negotiation.confidence}
              basePrice={originalPrice}
              offeredPrice={negotiation.offeredPrice}
              decision="REJECTED"
              showDetails={true}
              size="md"
              variant="full"
            />
          )}

          {/* AI Explainability Panel - Only shows when decisionMode === "AI" */}
          <AiExplainabilityPanel
            decision={status}
            confidence={negotiation.confidence}
            explanation={negotiation.message || negotiation.decisionReason}
            metadata={negotiation.metadata}
            decisionMode={decisionMode}
          />

          {/* Compare Decisions */}
          {!showComparison && (
            <button
              onClick={handleCompareDecisions}
              disabled={comparingDecisions}
              className="flex items-center gap-2 text-sm text-violet-600 dark:text-violet-400 
                       hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
            >
              {comparingDecisions ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              Compare AI vs Rule Decision
            </button>
          )}

          {showComparison && (ruleDecision || aiDecision) && (
            <DecisionComparisonCard
              ruleDecision={ruleDecision}
              aiDecision={aiDecision}
              showComparison={true}
            />
          )}

          <AiExplanationModal
            isOpen={showAiModal}
            onClose={() => setShowAiModal(false)}
            decision={status}
            explanation={negotiation.message}
            confidence={negotiation.confidence}
            finalPrice={negotiation.offeredPrice}
            attemptNumber={negotiation.attemptNumber}
          />
        </div>
      );
    }

    // ========== PENDING / OTHER ==========
    return (
      <div className="space-y-4">
        <Card className="border-2 border-blue-500/50">
          <CardContent className="py-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-500 mb-1">
                  {status || "Offer Submitted"}
                </h3>
                <p className="text-2xl font-bold text-primary-900 dark:text-surface-100 mb-1">
                  {formatCurrency(negotiation.offeredPrice || finalPrice)}
                </p>
                {negotiation.message && (
                  <p className="text-sm text-surface-500 mb-4">
                    {negotiation.message}
                  </p>
                )}

                <div className="border-t border-surface-200 dark:border-primary-700 pt-4 mt-4">
                  <p className="text-sm text-surface-500 mb-3">Submit another offer:</p>
                  
                  <div className="mb-4">
                    <DecisionModeToggle
                      mode={decisionMode}
                      onChange={handleModeChange}
                      disabled={submitting}
                    />
                  </div>

                  <form onSubmit={handleSubmitOffer} className="flex gap-2">
                    <div className="relative flex-1">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        placeholder="New offer"
                        className="input-field pl-10"
                        disabled={submitting}
                      />
                    </div>
                    <Button type="submit" disabled={submitting || !offerAmount}>
                      {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit"}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Confidence Indicator - Compact for Pending */}
        {decisionMode === "AI" && negotiation.confidence && (
          <AiConfidenceIndicator
            confidence={negotiation.confidence}
            basePrice={originalPrice}
            offeredPrice={negotiation.offeredPrice}
            decision={status}
            showDetails={true}
            size="sm"
            variant="compact"
          />
        )}

        {/* AI Explainability Panel - Only shows when decisionMode === "AI" */}
        <AiExplainabilityPanel
          decision={status}
          confidence={negotiation.confidence}
          explanation={negotiation.message || negotiation.decisionReason}
          metadata={negotiation.metadata}
          decisionMode={decisionMode}
        />

        <AiExplanationModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          decision={status}
          explanation={negotiation.message}
          confidence={negotiation.confidence}
          finalPrice={finalPrice}
          attemptNumber={negotiation.attemptNumber}
        />
      </div>
    );
  }

  // ========== DEFAULT: INITIAL OFFER FORM ==========
  return (
    <Card className="mb-6">
      <CardContent className="py-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-accent-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-accent-500" />
          </div>
          <h3 className="text-lg font-semibold text-primary-900 dark:text-surface-100 mb-2">
            Start Negotiating
          </h3>
          <p className="text-surface-500 dark:text-surface-400 mb-4">
            Make an offer below the list price of {formatCurrency(originalPrice)}
          </p>
          
          {/* AI Powered Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-500/10 
                        to-purple-500/10 rounded-full mb-6">
            <Brain className="w-4 h-4 text-violet-500" />
            <span className="text-xs font-medium text-violet-600 dark:text-violet-400">
              AI-Powered Pricing
            </span>
          </div>

          {/* Decision Mode Toggle */}
          <div className="mb-6">
            <DecisionModeToggle
              mode={decisionMode}
              onChange={handleModeChange}
              disabled={submitting}
            />
          </div>

          <form onSubmit={handleSubmitOffer} className="max-w-sm mx-auto">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  placeholder="Your offer"
                  className="input-field pl-10"
                  disabled={submitting}
                />
              </div>
              <Button
                type="submit"
                disabled={submitting || !offerAmount}
                className="px-6"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Helpful Tip */}
          <p className="text-xs text-surface-400 mt-4">
            💡 Your trust score influences AI pricing decisions
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default NegotiationInterface;