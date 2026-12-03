import { useContext, useEffect, useState } from "react";
import delete_icon from "../../assets/delete.png";
import { CoinContext } from "../../context/coinContext";
import { AuthContext } from "../../context/authContext";
import { api } from "../../services/api";
import "./alertPanel.css";
import { toast } from "sonner";

const AlertPanel = ({ isOpen = true, onClose = () => { } }) => {
    const { allCoin } = useContext(CoinContext);
    const { isAuthenticated } = useContext(AuthContext);

    const [alerts, setAlerts] = useState([]);
    const [selectedCoin, setSelectedCoin] = useState("");
    const [condition, setCondition] = useState("above");
    const [targetPrice, setTargetPrice] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchAlerts = async () => {
        try {
            const data = await api("/api/alerts");
            console.log(data);

            setAlerts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching alerts:", error);
        }
    };

    useEffect(() => {
        if (isAuthenticated && isOpen) {
            fetchAlerts();
        } else if (!isAuthenticated) {
            setAlerts([]);
        }
    }, [isAuthenticated, isOpen]);

    const handleCreateAlert = async (event) => {
        event.preventDefault();

        const coin = allCoin.find(
            (item) => item.id === selectedCoin
        );

        if (!coin || !coin.binanceSymbol) {
            console.error("Selected coin has no Binance mapping");
            toast.warning("This coin does not support price alerts");
            return;
        }

        if (!targetPrice || Number(targetPrice) <= 0) {
            toast.warning("Please enter a valid target price");
            return;
        }

        try {
            setLoading(true);

            await api("/api/alerts", {
                method: "POST",
                body: JSON.stringify({
                    coinGeckoId: coin.id,
                    symbol: coin.symbol,
                    binanceSymbol: coin.binanceSymbol,
                    condition,
                    targetPrice: Number(targetPrice)
                })
            });

            toast.success(
                `Alert set: ${coin.symbol.toUpperCase()} ${condition} $${Number(targetPrice).toLocaleString()}`
            );

            setSelectedCoin("");
            setTargetPrice("");

            await fetchAlerts();
        } catch (error) {
            console.error("Error creating alert:", error);
            toast.error(error.message || "Failed to create alert");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAlert = async (alertId) => {
        try {
            await api(`/api/alerts/${alertId}`, {
                method: "DELETE"
            });

            toast.success("Alert deleted");

            setAlerts((currentAlerts) =>
                currentAlerts.filter(
                    (alert) => alert._id !== alertId
                )
            );
        } catch (error) {
            console.error("Error deleting alert:", error);
            toast.error(error.message || "Failed to delete alert");
        }
    };

    const handleTogglePause = async (alert) => {
        const currentStatus =
            alert.status || (alert.triggered ? "triggered" : "active");

        if (currentStatus === "triggered") {
            return;
        }

        const action = currentStatus === "active" ? "pause" : "resume";

        try {
            const updated = await api(`/api/alerts/${alert._id}/${action}`, {
                method: "PATCH"
            });

            toast.info(`Alert ${action === "pause" ? "paused" : "resumed"}`);

            setAlerts((currentAlerts) =>
                currentAlerts.map((item) =>
                    item._id === alert._id ? updated : item
                )
            );
        } catch (error) {
            console.error(`Error trying to ${action} alert:`, error);
            toast.error(error.message || `Failed to ${action} alert`);
        }
    };

    if (!isOpen || !isAuthenticated) {
        return null;
    }

    const availableCoins = allCoin.filter(
        (coin) => coin.binanceSymbol
    );

    return (
        <>
            <div
                className="alert-backdrop"
                onClick={onClose}
            />

            <aside className="alert-drawer">
                <div className="drawer-header">
                    <h2>Price Alerts</h2>

                    <button
                        className="btn-close"
                        onClick={onClose}
                        aria-label="Close panel"
                    >
                        ✕
                    </button>
                </div>

                <section className="drawer-section">
                    <span className="section-label">
                        Set New Alert
                    </span>

                    <form
                        className="alert-form"
                        onSubmit={handleCreateAlert}
                    >
                        <div className="form-row">
                            <div className="input-group flex-2">
                                <label>Coin</label>

                                <select
                                    value={selectedCoin}
                                    onChange={(event) =>
                                        setSelectedCoin(
                                            event.target.value
                                        )
                                    }
                                    required
                                >
                                    <option value="">
                                        Select coin
                                    </option>

                                    {availableCoins.map(
                                        (coin) => (
                                            <option
                                                key={coin.id}
                                                value={coin.id}
                                            >
                                                {coin.name} (
                                                {coin.symbol.toUpperCase()}
                                                )
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div className="input-group flex-1">
                                <label>Condition</label>

                                <select
                                    value={condition}
                                    onChange={(event) =>
                                        setCondition(
                                            event.target.value
                                        )
                                    }
                                >
                                    <option value="above">
                                        Above
                                    </option>

                                    <option value="below">
                                        Below
                                    </option>
                                </select>
                            </div>
                        </div>

                        <div className="input-group">
                            <label>
                                Target Price (USD)
                            </label>

                            <input
                                type="number"
                                placeholder="e.g. 115000"
                                value={targetPrice}
                                onChange={(event) =>
                                    setTargetPrice(
                                        event.target.value
                                    )
                                }
                                min="0"
                                step="any"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-create-alert"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating..."
                                : "Create Alert"}
                        </button>
                    </form>
                </section>

                <section className="drawer-section flex-grow">
                    <div className="section-header-row">
                        <span className="section-label">
                            Your Active Alerts
                        </span>

                        <span className="badge-count">
                            {alerts.length}
                        </span>
                    </div>

                    <div className="alert-items-list">
                        {alerts.length === 0 ? (
                            <p className="empty-state">
                                No active alerts set.
                            </p>
                        ) : (
                            alerts.map((alert) => {
                                const status =
                                    alert.status ||
                                    (alert.triggered ? "triggered" : "active");

                                return (
                                    <div
                                        className="alert-card"
                                        key={alert._id}
                                    >
                                        <div className="alert-card-left">
                                            <div className="coin-avatar">
                                                {alert.symbol
                                                    .slice(0, 3)
                                                    .toUpperCase()}
                                            </div>

                                            <div className="coin-info">
                                                <div className="coin-title">
                                                    <strong>
                                                        {alert.symbol.toUpperCase()}
                                                    </strong>

                                                    <span className="coin-sym">
                                                        {alert.binanceSymbol}
                                                    </span>
                                                </div>

                                                <div className="condition-line">
                                                    <span
                                                        className={`cond-tag ${alert.condition}`}
                                                    >
                                                        {alert.condition.toUpperCase()}
                                                    </span>

                                                    <span className="price-val">
                                                        $
                                                        {Number(
                                                            alert.targetPrice
                                                        ).toLocaleString()}
                                                    </span>
                                                </div>

                                                <span
                                                    className={`status-pill ${status}`}
                                                >
                                                    {status
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        status.slice(1)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="alert-card-actions">
                                            {status !== "triggered" && (
                                                <button
                                                    type="button"
                                                    className="btn-toggle-status"
                                                    onClick={() =>
                                                        handleTogglePause(alert)
                                                    }
                                                >
                                                    {status === "active"
                                                        ? "Pause"
                                                        : "Resume"}
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                className="btn-delete"
                                                onClick={() =>
                                                    handleDeleteAlert(alert._id)
                                                }
                                                title="Delete Alert"
                                            >
                                                <img
                                                    style={{
                                                        height: "25px"
                                                    }}
                                                    src={delete_icon}
                                                    alt="delete"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>
            </aside>
        </>
    );
};

export default AlertPanel;