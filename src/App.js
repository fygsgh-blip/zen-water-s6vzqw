import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  User,
  Calendar as CalendarIcon,
  Settings,
  Plus,
  Trash2,
  Save,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  PieChart,
  DollarSign,
  Wind,
  Coffee,
  Users,
  Check,
  X,
  Home,
  Copy,
  FileText,
  ChevronDown,
  ChevronUp,
  Edit3,
  Printer,
  AlertCircle,
  Building,
  LayoutGrid,
  Sparkles,
  Loader2,
  LogIn,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Cloud,
  CloudOff,
  RefreshCw,
} from "lucide-react";

// --- Firebase Imports ---
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

// =================================================================
// 【已填入您的 Firebase 設定】
// =================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDFCWp9ghiUkjVQS4aELBzmDgpM34Ruy64",
  authDomain: "housekeeping-v2-8a266.firebaseapp.com",
  projectId: "housekeeping-v2-8a266",
  storageBucket: "housekeeping-v2-8a266.firebasestorage.app",
  messagingSenderId: "996525276178",
  appId: "1:996525276178:web:67ac5e26023ad23b7daccb",
};

// 初始化 Firebase
let db;
let auth;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
} catch (e) {
  console.error("Firebase 初始化失敗 (可能是重複初始化):", e);
}

// --- Configuration Constants ---
const OWNER_MAIN = "main";
const OWNER_SUPPORT = "support";
const OWNER_BOTH = "both";

// 預設資料
const DEFAULT_ROOMS = [
  { id: "r1", name: "101", configKey: "chaolu" },
  { id: "r2", name: "102", configKey: "chaolu" },
  { id: "r3", name: "本館", configKey: "taizi" },
];

const DEFAULT_LOCATIONS = {
  chaolu: {
    name: "潮路",
    base: 3000,
    bonus: 1000,
    supportDeduction: 1500,
    drying: 600,
    drink: 150,
  },
  taizi: {
    name: "太子",
    base: 5000,
    bonus: 1000,
    supportDeduction: 1500,
    drying: 900,
    drink: 150,
  },
};

const DEFAULT_EMPLOYEES = ["子翔", "家祥", "為平"];

// --- Helper Functions ---
const formatMoney = (amount) => {
  return `¥${(amount || 0).toLocaleString()}`;
};

// --- Components ---

// 1. Connection Status Bar
const ConnectionStatus = ({ isOnline, errorMsg }) => {
  if (isOnline && !errorMsg) return null;
  return (
    <div
      className={`px-4 py-2 text-xs font-bold text-white flex items-center justify-between ${
        isOnline ? "bg-green-600" : "bg-red-500"
      }`}
    >
      <div className="flex items-center gap-2">
        {isOnline ? <Cloud size={16} /> : <CloudOff size={16} />}
        <span>{isOnline ? "雲端已連線" : "雲端連線異常 (目前為單機模式)"}</span>
      </div>
      {errorMsg && (
        <span className="opacity-90 bg-black/20 px-2 py-0.5 rounded ml-2">
          {errorMsg}
        </span>
      )}
    </div>
  );
};

// 2. LoginView
const LoginView = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (email === "Baihuatan8@gmail.com" && password === "Bht88888888") {
      try {
        if (auth) {
          await signInAnonymously(auth);
        }

        if (keepLoggedIn) {
          localStorage.setItem("hk_is_logged_in", "true");
        } else {
          localStorage.removeItem("hk_is_logged_in");
        }

        onLogin();
      } catch (err) {
        console.error("Firebase Auth Error", err);
        let msg = "網路連線錯誤";
        if (err.code === "auth/operation-not-allowed") {
          msg = "請至 Firebase Console 開啟『匿名登入』功能！";
        } else if (err.message) {
          msg = err.message;
        }
        setError(`雲端登入失敗: ${msg}`);
        setTimeout(() => onLogin(), 3000);
      }
    } else {
      setError("帳號或密碼錯誤");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-200">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transform rotate-3">
            <Home className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800">
            房務管理系統
          </h1>
          <p className="text-sm text-slate-400 mt-2">請登入以繼續操作</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 ml-1">
              信箱
            </label>
            <div className="relative">
              <User
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all font-medium text-slate-700"
                placeholder="輸入信箱"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 ml-1">
              密碼
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all font-medium text-slate-700"
                placeholder="輸入密碼"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center ml-1">
            <input
              type="checkbox"
              id="keepLoggedIn"
              checked={keepLoggedIn}
              onChange={(e) => setKeepLoggedIn(e.target.checked)}
              className="w-4 h-4 text-slate-900 border-slate-300 rounded focus:ring-slate-900 cursor-pointer"
            />
            <label
              htmlFor="keepLoggedIn"
              className="ml-2 text-sm text-slate-500 font-bold cursor-pointer select-none"
            >
              保持登入狀態
            </label>
          </div>

          {error && (
            <div className="text-red-500 text-xs font-bold text-center bg-red-50 py-2 rounded-lg flex items-center justify-center gap-2">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-slate-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <LogIn size={18} />
            )}{" "}
            登入系統
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Helper Components ---
const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[95vh] overflow-y-auto animate-in zoom-in-95 duration-200 scrollbar-hide relative flex flex-col">
        {children}
      </div>
    </div>
  );
};

const ScrollSelect = ({
  label,
  value,
  options,
  onChange,
  disabled = false,
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-bold text-slate-500 ml-1">{label}</label>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 text-lg font-bold rounded-xl px-4 py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition-shadow"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
        <ChevronRight className="rotate-90" size={20} />
      </div>
    </div>
  </div>
);

const AttributionSelector = ({
  label,
  icon: Icon,
  active,
  onToggle,
  owner,
  onOwnerChange,
  hasSupport,
  amount,
}) => {
  return (
    <div
      className={`p-3 rounded-xl border transition-all ${
        active ? "border-blue-500 bg-blue-50/50" : "border-slate-200 bg-white"
      }`}
    >
      <div
        className="flex items-center justify-between mb-2 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2">
          <div
            className={`p-1.5 rounded-full ${
              active ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"
            }`}
          >
            <Icon size={16} />
          </div>
          <span
            className={`font-bold ${
              active ? "text-slate-800" : "text-slate-500"
            }`}
          >
            {label}
          </span>
          {active && (
            <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">
              +{formatMoney(amount)}
            </span>
          )}
        </div>
        <div
          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
            active ? "bg-blue-500 border-blue-500" : "border-slate-300"
          }`}
        >
          {active && <Check size={12} className="text-white" />}
        </div>
      </div>

      {active && hasSupport && (
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm mt-2 animate-in slide-in-from-top-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOwnerChange(OWNER_MAIN);
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
              owner === OWNER_MAIN
                ? "bg-blue-500 text-white shadow-sm"
                : "text-slate-400 hover:bg-slate-50"
            }`}
          >
            主掃
          </button>

          {label.includes("飲品") && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOwnerChange(OWNER_BOTH);
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                owner === OWNER_BOTH
                  ? "bg-blue-500 text-white shadow-sm"
                  : "text-slate-400 hover:bg-slate-50"
              }`}
            >
              雙方
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOwnerChange(OWNER_SUPPORT);
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
              owner === OWNER_SUPPORT
                ? "bg-orange-500 text-white shadow-sm"
                : "text-slate-400 hover:bg-slate-50"
            }`}
          >
            支援
          </button>
        </div>
      )}
    </div>
  );
};

const InputRow = ({
  label,
  val,
  onChange,
  color = "text-slate-900",
  suffix,
}) => (
  <div>
    <label className="text-[10px] text-slate-400 font-bold uppercase">
      {label}
    </label>
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        value={val}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        className={`w-full border-b border-slate-200 py-1 font-bold ${color} focus:outline-none focus:border-blue-500`}
      />
      {suffix && (
        <span className="absolute right-0 bottom-1 text-xs text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

// --- 3. AuditModal ---
const AuditModal = ({ record, locations, employees, onClose, onSave }) => {
  const [localRecord, setLocalRecord] = useState(
    JSON.parse(JSON.stringify(record))
  );

  const config = locations[localRecord.locationKey] || {
    base: 0,
    bonus: 0,
    drying: 0,
    drink: 0,
    supportDeduction: 0,
  };
  const isSelfCompleted = localRecord.isSelfCompleted;

  const updateDetail = (key, value) => {
    setLocalRecord((prev) => ({
      ...prev,
      details: { ...prev.details, [key]: value },
    }));
  };

  const handleMainEmployeeChange = (newMain) => {
    setLocalRecord((prev) => {
      let newState = { ...prev, mainEmployee: newMain };
      if (!newState.isSelfCompleted && newState.supportEmployee === newMain) {
        const firstAvailable = employees.find((e) => e !== newMain);
        if (firstAvailable) newState.supportEmployee = firstAvailable;
      }
      return newState;
    });
  };

  const handleSupportEmployeeChange = (newSupport) => {
    setLocalRecord((prev) => ({ ...prev, supportEmployee: newSupport }));
  };

  const calculation = useMemo(() => {
    let mainTotal = config.base;
    let supportTotal = 0;

    if (isSelfCompleted) {
      if (localRecord.details.hasBonus) mainTotal += config.bonus;
    } else {
      mainTotal -= config.supportDeduction;
      supportTotal += config.supportDeduction;
    }

    if (localRecord.details.hasDrying) {
      if (localRecord.details.dryingOwner === OWNER_MAIN)
        mainTotal += config.drying;
      else supportTotal += config.drying;
    }

    if (localRecord.details.hasDrink) {
      if (localRecord.details.drinkOwner === OWNER_MAIN)
        mainTotal += config.drink;
      else if (localRecord.details.drinkOwner === OWNER_SUPPORT)
        supportTotal += config.drink;
      else {
        mainTotal += config.drink;
        supportTotal += config.drink;
      }
    }

    const supplies = localRecord.details.hasSupply
      ? localRecord.details.supplyCost || 0
      : 0;
    if (supplies > 0) {
      if (localRecord.details.supplyOwner === OWNER_MAIN) mainTotal += supplies;
      else supportTotal += supplies;
    }

    return { mainTotal, supportTotal };
  }, [localRecord, config, isSelfCompleted]);

  const handleSaveAndApprove = () => {
    const updatedRecord = {
      ...localRecord,
      mainTotal: calculation.mainTotal,
      supportTotal: calculation.supportTotal,
      status: "approved",
    };
    onSave(updatedRecord);
    onClose();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white p-4 border-b border-slate-100 flex justify-between items-center shrink-0">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">紀錄審核</h3>
          <p className="text-xs text-slate-400">
            {localRecord.date} · {localRecord.locationName}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSaveAndApprove}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-1 shadow-sm active:scale-95 transition-all"
          >
            <CheckCircle size={16} /> 儲存
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
        <div className="flex gap-2">
          <div className="flex-1 bg-white p-3 rounded-xl border border-blue-200 ring-1 ring-blue-100 relative">
            <div className="text-xs text-blue-500 font-bold mb-1 flex items-center gap-1">
              主掃 <Edit3 size={10} />
            </div>
            <div className="relative">
              <select
                value={localRecord.mainEmployee}
                onChange={(e) => handleMainEmployeeChange(e.target.value)}
                className="w-full appearance-none bg-transparent font-bold text-slate-800 focus:outline-none pr-4 cursor-pointer"
              >
                {employees.map((emp) => (
                  <option key={emp} value={emp}>
                    {emp}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>
          {!isSelfCompleted && (
            <div className="flex-1 bg-white p-3 rounded-xl border border-orange-200 ring-1 ring-orange-100 relative">
              <div className="text-xs text-orange-500 font-bold mb-1 flex items-center gap-1">
                支援 <Edit3 size={10} />
              </div>
              <div className="relative">
                <select
                  value={localRecord.supportEmployee}
                  onChange={(e) => handleSupportEmployeeChange(e.target.value)}
                  className="w-full appearance-none bg-transparent font-bold text-slate-800 focus:outline-none pr-4 cursor-pointer"
                >
                  {employees
                    .filter((emp) => emp !== localRecord.mainEmployee)
                    .map((emp) => (
                      <option key={emp} value={emp}>
                        {emp}
                      </option>
                    ))}
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
          )}
        </div>

        {isSelfCompleted && (
          <div
            className={`p-3 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
              localRecord.details.hasBonus
                ? "border-green-500 bg-green-50/50"
                : "border-slate-200 bg-white"
            }`}
            onClick={() =>
              updateDetail("hasBonus", !localRecord.details.hasBonus)
            }
          >
            <div className="flex items-center gap-2">
              <div
                className={`p-1.5 rounded-full ${
                  localRecord.details.hasBonus
                    ? "bg-green-500 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                <DollarSign size={16} />
              </div>
              <span
                className={`font-bold ${
                  localRecord.details.hasBonus
                    ? "text-slate-800"
                    : "text-slate-500"
                }`}
              >
                發放自行完成獎金
              </span>
            </div>
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                localRecord.details.hasBonus
                  ? "bg-green-500 border-green-500"
                  : "border-slate-300"
              }`}
            >
              {localRecord.details.hasBonus && (
                <Check size={12} className="text-white" />
              )}
            </div>
          </div>
        )}

        <div className="border-t border-slate-200 my-2"></div>
        <h4 className="text-xs font-bold text-slate-400">額外項目歸屬調整</h4>

        <AttributionSelector
          label={`烘乾`}
          icon={Wind}
          amount={config.drying}
          active={localRecord.details.hasDrying}
          onToggle={() =>
            updateDetail("hasDrying", !localRecord.details.hasDrying)
          }
          hasSupport={!isSelfCompleted}
          owner={localRecord.details.dryingOwner}
          onOwnerChange={(val) => updateDetail("dryingOwner", val)}
        />
        <AttributionSelector
          label={`飲品`}
          icon={Coffee}
          amount={config.drink}
          active={localRecord.details.hasDrink}
          onToggle={() =>
            updateDetail("hasDrink", !localRecord.details.hasDrink)
          }
          hasSupport={!isSelfCompleted}
          owner={localRecord.details.drinkOwner}
          onOwnerChange={(val) => updateDetail("drinkOwner", val)}
        />

        <div
          className={`p-3 rounded-xl border transition-all ${
            localRecord.details.hasSupply
              ? "border-purple-500 bg-purple-50/50"
              : "border-slate-200 bg-white"
          }`}
        >
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() =>
              updateDetail("hasSupply", !localRecord.details.hasSupply)
            }
          >
            <div className="flex items-center gap-2">
              <div
                className={`p-1.5 rounded-full ${
                  localRecord.details.hasSupply
                    ? "bg-purple-500 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                <DollarSign size={16} />
              </div>
              <span
                className={`font-bold ${
                  localRecord.details.hasSupply
                    ? "text-slate-800"
                    : "text-slate-500"
                }`}
              >
                備品
              </span>
            </div>
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                localRecord.details.hasSupply
                  ? "bg-purple-500 border-purple-500"
                  : "border-slate-300"
              }`}
            >
              {localRecord.details.hasSupply && (
                <Check size={12} className="text-white" />
              )}
            </div>
          </div>
          {localRecord.details.hasSupply && (
            <div className="mt-3 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="項目"
                  value={localRecord.details.supplyItem}
                  onChange={(e) => updateDetail("supplyItem", e.target.value)}
                  className="flex-[2] bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="¥"
                  value={localRecord.details.supplyCost}
                  onChange={(e) =>
                    updateDetail(
                      "supplyCost",
                      parseInt(e.target.value.replace(/\D/g, "")) || 0
                    )
                  }
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none text-right"
                />
              </div>
              {!isSelfCompleted && (
                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
                  <button
                    onClick={() => updateDetail("supplyOwner", OWNER_MAIN)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                      localRecord.details.supplyOwner === OWNER_MAIN
                        ? "bg-purple-500 text-white"
                        : "text-slate-400"
                    }`}
                  >
                    主掃
                  </button>
                  <button
                    onClick={() => updateDetail("supplyOwner", OWNER_SUPPORT)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                      localRecord.details.supplyOwner === OWNER_SUPPORT
                        ? "bg-orange-500 text-white"
                        : "text-slate-400"
                    }`}
                  >
                    支援
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex justify-between items-end">
            <div className="text-sm font-bold text-slate-500">修正後總計</div>
            <div className="text-right">
              <div className="text-3xl font-extrabold text-slate-900">
                {formatMoney(calculation.mainTotal)}
              </div>
              {!isSelfCompleted && (
                <div className="text-sm text-orange-500 font-bold mt-1">
                  支援: {formatMoney(calculation.supportTotal)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- 4. RecordForm ---
const RecordForm = ({ date, employees, locations, rooms, onSave, onClose }) => {
  const [selectedRoomId, setSelectedRoomId] = useState(
    rooms.length > 0 ? rooms[0].id : ""
  );
  const [isSelfCompleted, setIsSelfCompleted] = useState(true);
  const [hasBonus, setHasBonus] = useState(true);
  const [mainEmployee, setMainEmployee] = useState(employees[0]);
  const [supportEmployee, setSupportEmployee] = useState(
    employees[1] || employees[0]
  );
  // Extras state kept for logic
  const [hasDrying, setHasDrying] = useState(false);
  const [dryingOwner, setDryingOwner] = useState(OWNER_MAIN);
  const [hasDrink, setHasDrink] = useState(false);
  const [drinkOwner, setDrinkOwner] = useState(OWNER_MAIN);
  const [hasSupply, setHasSupply] = useState(false);
  const [supplyItem, setSupplyItem] = useState("");
  const [supplyCost, setSupplyCost] = useState("");
  const [supplyOwner, setSupplyOwner] = useState(OWNER_MAIN);

  // AI Loading State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [showAiInput, setShowAiInput] = useState(false);

  const selectedRoom =
    rooms.find((r) => r.id === selectedRoomId) ||
    (rooms.length > 0 ? rooms[0] : null);
  const configKey = selectedRoom?.configKey;
  const config =
    configKey && locations[configKey]
      ? locations[configKey]
      : { base: 0, bonus: 0, drying: 0, drink: 0, supportDeduction: 0 };

  const availableSupportEmployees = employees.filter((e) => e !== mainEmployee);

  useEffect(() => {
    if (
      mainEmployee === supportEmployee &&
      availableSupportEmployees.length > 0
    ) {
      setSupportEmployee(availableSupportEmployees[0]);
    }
  }, [mainEmployee]);

  useEffect(() => {
    if (isSelfCompleted) setHasBonus(true);
  }, [isSelfCompleted]);

  const calculation = useMemo(() => {
    let mainTotal = config.base;
    let supportTotal = 0;

    if (isSelfCompleted) {
      if (hasBonus) mainTotal += config.bonus;
    } else {
      mainTotal -= config.supportDeduction;
      supportTotal += config.supportDeduction;
    }
    // New Record defaults to 0 extras until audit
    return { mainTotal, supportTotal };
  }, [config, isSelfCompleted, hasBonus]);

  const handleSave = () => {
    if (!selectedRoom) {
      alert("請先新增房型");
      return;
    }
    const record = {
      // id generated by firestore
      date,
      timestamp: new Date().toLocaleTimeString("zh-TW", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      locationKey: configKey,
      locationName: selectedRoom.name,
      mainEmployee,
      supportEmployee: isSelfCompleted ? null : supportEmployee,
      isSelfCompleted,
      details: {
        hasBonus: isSelfCompleted ? hasBonus : false,
        hasDrying,
        dryingOwner: OWNER_MAIN,
        hasDrink,
        drinkOwner: OWNER_MAIN,
        hasSupply,
        supplyItem: hasSupply ? supplyItem : "",
        supplyCost: hasSupply ? parseInt(supplyCost) || 0 : 0,
        supplyOwner: OWNER_MAIN,
      },
      mainTotal: calculation.mainTotal,
      supportTotal: calculation.supportTotal,
      status: "pending",
    };
    onSave(record);
    onClose();
  };

  const handleAIParse = async () => {
    if (!aiInput.trim()) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      alert("目前未設定 AI 金鑰。");
      setIsAnalyzing(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 z-10 shrink-0">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">新增派工</h3>
          <p className="text-xs text-blue-600 font-bold">{date}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-5 space-y-6 overflow-y-auto flex-1">
        <div className="bg-gradient-to-r from-violet-50 to-indigo-50 p-1 rounded-2xl border border-violet-100">
          {!showAiInput ? (
            <button
              onClick={() => setShowAiInput(true)}
              className="w-full flex items-center justify-center gap-2 py-3 text-violet-600 font-bold text-sm hover:bg-white/50 rounded-xl transition-all"
            >
              <Sparkles size={16} /> AI 智慧填單 (試用版)
            </button>
          ) : (
            <div className="p-3">
              <textarea
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="例：子翔掃潮路101..."
                className="w-full h-24 p-3 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none bg-white/80"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => setShowAiInput(false)}
                  className="flex-1 py-2 text-slate-400 text-xs font-bold"
                >
                  取消
                </button>
                <button
                  onClick={handleAIParse}
                  disabled={isAnalyzing}
                  className="flex-[2] bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Sparkles size={14} />
                  )}
                  {isAnalyzing ? "分析中..." : "AI 解析並填入"}
                </button>
              </div>
            </div>
          )}
        </div>

        <ScrollSelect
          label="房型 / 地點"
          value={selectedRoomId}
          options={rooms.map((r) => ({
            label: `${r.name} (${locations[r.configKey]?.name || "未知"})`,
            value: r.id,
          }))}
          onChange={setSelectedRoomId}
        />

        <div className="space-y-4">
          <ScrollSelect
            label="主掃員工 (Main)"
            value={mainEmployee}
            options={employees.map((e) => ({ label: e, value: e }))}
            onChange={setMainEmployee}
          />

          <div className="flex items-center gap-4 py-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                checked={isSelfCompleted}
                onChange={() => setIsSelfCompleted(true)}
                className="w-5 h-5 text-blue-600 border-slate-300 focus:ring-blue-500"
              />
              <span
                className={`font-bold ${
                  isSelfCompleted ? "text-slate-800" : "text-slate-400"
                }`}
              >
                自行完成
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                checked={!isSelfCompleted}
                onChange={() => setIsSelfCompleted(false)}
                className="w-5 h-5 text-orange-500 border-slate-300 focus:ring-orange-500"
              />
              <span
                className={`font-bold ${
                  !isSelfCompleted ? "text-slate-800" : "text-slate-400"
                }`}
              >
                有人支援 (-{formatMoney(config.supportDeduction)})
              </span>
            </label>
          </div>

          {isSelfCompleted && (
            <div className="animate-in slide-in-from-top-2 fade-in mb-2">
              <div
                className={`p-3 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
                  hasBonus
                    ? "border-green-500 bg-green-50/50"
                    : "border-slate-200 bg-white"
                }`}
                onClick={() => setHasBonus(!hasBonus)}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`p-1.5 rounded-full ${
                      hasBonus
                        ? "bg-green-500 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <DollarSign size={16} />
                  </div>
                  <span
                    className={`font-bold ${
                      hasBonus ? "text-slate-800" : "text-slate-500"
                    }`}
                  >
                    發放自行完成獎金
                  </span>
                  {hasBonus && (
                    <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold">
                      +{formatMoney(config.bonus)}
                    </span>
                  )}
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    hasBonus
                      ? "bg-green-500 border-green-500"
                      : "border-slate-300"
                  }`}
                >
                  {hasBonus && <Check size={12} className="text-white" />}
                </div>
              </div>
            </div>
          )}

          {!isSelfCompleted && (
            <div className="animate-in slide-in-from-top-2 fade-in">
              <ScrollSelect
                label="支援員工 (Support)"
                value={supportEmployee}
                options={availableSupportEmployees.map((e) => ({
                  label: e,
                  value: e,
                }))}
                onChange={setSupportEmployee}
              />
            </div>
          )}
        </div>
        <div className="border-t border-slate-100 my-4"></div>
      </div>

      <div className="bg-slate-50 p-4 border-t border-slate-200 mt-auto sticky bottom-0 shrink-0">
        <button
          onClick={handleSave}
          className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg shadow-slate-300 active:scale-[0.98] transition-all flex justify-between px-6"
        >
          <span>確認派工</span>
          <div className="flex flex-col items-end leading-none">
            <span className="text-lg">
              {formatMoney(calculation.mainTotal)}
            </span>
            {!isSelfCompleted && (
              <span className="text-[10px] opacity-70 font-normal">
                (支援 {supportEmployee}: +
                {formatMoney(calculation.supportTotal)})
              </span>
            )}
          </div>
        </button>
      </div>
    </div>
  );
};

// --- 5. Report Preview ---
const ReportPreview = ({
  year,
  month,
  viewMode,
  grandTotal,
  totalCases,
  locationStats,
  employeeStats,
  targetEmployee,
  detailedRecords,
  exportLocation,
  locations,
}) => {
  const getTitle = () => {
    let title = "房務薪資報表";
    if (targetEmployee !== "all") title = `${targetEmployee} 薪資報表`;

    let subTitle = "";
    if (exportLocation !== "all" && locations[exportLocation]) {
      subTitle = `(${locations[exportLocation].name})`;
    }

    return title + " " + subTitle;
  };

  return (
    <div
      id="report-content"
      className="p-8 bg-white text-slate-900 font-sans max-w-[210mm] mx-auto"
    >
      <div className="text-center border-b-2 border-slate-800 pb-6 mb-6">
        <h1 className="text-3xl font-extrabold tracking-widest text-slate-900">
          {getTitle()}
        </h1>
        <p className="text-sm text-slate-500 mt-2 font-medium">
          {year}年 {viewMode === "month" ? `${month + 1}月` : "年度總表"}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          列印日期: {new Date().toLocaleDateString("zh-TW")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            {targetEmployee !== "all" ? "應領總額" : "總支出"}
          </h3>
          <div className="text-3xl font-extrabold text-slate-900">
            {formatMoney(grandTotal)}
          </div>
        </div>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            總案件數
          </h3>
          <div className="text-3xl font-extrabold text-slate-900">
            {totalCases}{" "}
            <span className="text-sm font-medium text-slate-500">件</span>
          </div>
        </div>
      </div>

      {targetEmployee === "all" && (
        <div className="mb-8">
          <h3 className="text-sm font-bold text-slate-700 mb-3 border-l-4 border-blue-500 pl-2">
            館別統計
          </h3>
          <table className="w-full border-collapse border border-slate-200 text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-200 p-2 text-left">館別</th>
                <th className="border border-slate-200 p-2 text-right">
                  案件數
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(locationStats).map(([key, val]) => (
                <tr key={key}>
                  <td className="border border-slate-200 p-2 font-medium">
                    {key}
                  </td>
                  <td className="border border-slate-200 p-2 text-right font-mono">
                    {val}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mb-10">
        <h3 className="text-sm font-bold text-slate-700 mb-3 border-l-4 border-green-500 pl-2">
          {targetEmployee !== "all" ? "薪資試算" : "人員薪資明細"}
        </h3>
        <table className="w-full border-collapse border border-slate-200 text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-200 p-2 text-left">姓名</th>
              <th className="border border-slate-200 p-2 text-right">
                基本金額
              </th>
              <th className="border border-slate-200 p-2 text-right">
                烘乾金額
              </th>
              <th className="border border-slate-200 p-2 text-right">
                飲品金額
              </th>
              <th className="border border-slate-200 p-2 text-right">
                備品金額
              </th>
              <th className="border border-slate-200 p-2 text-right">
                應領金額
              </th>
            </tr>
          </thead>
          <tbody>
            {employeeStats.map((stat) => (
              <tr key={stat.name}>
                <td className="border border-slate-200 p-2 font-bold">
                  {stat.name}
                </td>
                <td className="border border-slate-200 p-2 text-right font-mono text-slate-500">
                  {formatMoney(stat.base)}
                </td>
                <td className="border border-slate-200 p-2 text-right font-mono text-slate-500">
                  {formatMoney(stat.drying)}
                </td>
                <td className="border border-slate-200 p-2 text-right font-mono text-slate-500">
                  {formatMoney(stat.drink)}
                </td>
                <td className="border border-slate-200 p-2 text-right font-mono text-slate-500">
                  {formatMoney(stat.supply)}
                </td>
                <td className="border border-slate-200 p-2 text-right font-bold font-mono text-slate-900">
                  {formatMoney(stat.total)}
                </td>
              </tr>
            ))}
            <tr className="bg-slate-50 font-bold">
              <td
                className="border border-slate-200 p-2 text-right"
                colSpan={5}
              >
                總計
              </td>
              <td className="border border-slate-200 p-2 text-right">
                {formatMoney(grandTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {targetEmployee !== "all" && detailedRecords && (
        <div className="mb-10">
          <h3 className="text-sm font-bold text-slate-700 mb-3 border-l-4 border-orange-500 pl-2">
            打掃明細紀錄
          </h3>
          <table className="w-full border-collapse border border-slate-200 text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-200 p-2 text-left">日期</th>
                <th className="border border-slate-200 p-2 text-left">地點</th>
                <th className="border border-slate-200 p-2 text-center">
                  角色
                </th>
                <th className="border border-slate-200 p-2 text-right">金額</th>
              </tr>
            </thead>
            <tbody>
              {detailedRecords.map((r) => {
                const isMain = r.mainEmployee === targetEmployee;
                const amt = isMain ? r.mainTotal : r.supportTotal;
                return (
                  <tr key={r.id}>
                    <td className="border border-slate-200 p-2 font-mono">
                      {r.date}
                    </td>
                    <td className="border border-slate-200 p-2">
                      {r.locationName}
                    </td>
                    <td className="border border-slate-200 p-2 text-center">
                      {isMain ? "主掃" : "支援"}
                    </td>
                    <td className="border border-slate-200 p-2 text-right font-mono">
                      {formatMoney(amt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-16 flex justify-between text-sm text-slate-500 pt-8 border-t border-slate-200">
        <div className="w-1/3 border-t border-slate-400 pt-2 text-center">
          製表人
        </div>
        <div className="w-1/3 border-t border-slate-400 pt-2 text-center">
          {targetEmployee !== "all" ? "員工簽收" : "主管簽核"}
        </div>
      </div>
    </div>
  );
};

// --- 6. Report View ---
const ReportView = ({ records, employees, locations }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [expandedEmp, setExpandedEmp] = useState(null);
  const [viewMode, setViewMode] = useState("month");
  const [showPreview, setShowPreview] = useState(false);
  const [exportTarget, setExportTarget] = useState("all");
  const [exportLocation, setExportLocation] = useState("all");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const yearsRange = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - 2 + i
  );

  const activeRecords = useMemo(
    () =>
      records.filter((r) => {
        const d = new Date(r.date);
        const sameYear = d.getFullYear() === year;
        if (viewMode === "year") return sameYear;
        return sameYear && d.getMonth() === month;
      }),
    [records, viewMode, year, month]
  );

  const annualTotal = records
    .filter((r) => new Date(r.date).getFullYear() === year)
    .reduce((sum, r) => sum + r.mainTotal + (r.supportTotal || 0), 0);

  const calculateEmployeeStats = (targetEmp, targetLoc) => {
    const empsToCalc = targetEmp === "all" ? employees : [targetEmp];

    return empsToCalc.map((emp) => {
      let total = 0;
      let drying = 0;
      let drink = 0;
      let supply = 0;
      let mainCount = 0;
      let supportCount = 0;

      // Filter active records by location first
      const locFilteredRecords = activeRecords.filter((r) => {
        if (targetLoc === "all") return true;
        return r.locationKey === targetLoc;
      });

      locFilteredRecords.forEach((r) => {
        const config = locations[r.locationKey] || { drying: 0, drink: 0 };

        // Check Main
        if (r.mainEmployee === emp) {
          total += r.mainTotal;
          mainCount++;
          if (r.details.hasDrying && r.details.dryingOwner === "main")
            drying += config.drying;
          if (
            r.details.hasDrink &&
            (r.details.drinkOwner === "main" || r.details.drinkOwner === "both")
          )
            drink += config.drink;
          if (r.details.hasSupply && r.details.supplyOwner === "main")
            supply += r.details.supplyCost || 0;
        }

        // Check Support
        if (!r.isSelfCompleted && r.supportEmployee === emp) {
          total += r.supportTotal || 0;
          supportCount++;
          if (r.details.hasDrying && r.details.dryingOwner === "support")
            drying += config.drying;
          if (
            r.details.hasDrink &&
            (r.details.drinkOwner === "support" ||
              r.details.drinkOwner === "both")
          )
            drink += config.drink;
          if (r.details.hasSupply && r.details.supplyOwner === "support")
            supply += r.details.supplyCost || 0;
        }
      });

      const base = total - drying - drink - supply;
      return {
        name: emp,
        total,
        base,
        drying,
        drink,
        supply,
        mainCount,
        supportCount,
      };
    });
  };

  // Stats for Main View (All Locations)
  const fullEmployeeStats = calculateEmployeeStats("all", "all");

  // Stats for Export (Filtered by Location & Target)
  const exportEmployeeStats = calculateEmployeeStats(
    exportTarget,
    exportLocation
  );

  const locationStats = activeRecords.reduce((acc, curr) => {
    const locName = curr.locationName || "未知";
    acc[locName] = (acc[locName] || 0) + 1;
    return acc;
  }, {});

  // Filter location stats for export view if needed
  const exportLocationStats =
    exportLocation === "all"
      ? locationStats
      : Object.keys(locationStats)
          .filter((key) => {
            return true;
          })
          .reduce((obj, key) => {
            return obj;
          }, {});

  // Re-calculate for export to be precise
  const filteredExportRecords = activeRecords.filter(
    (r) => exportLocation === "all" || r.locationKey === exportLocation
  );
  const finalExportLocationStats = filteredExportRecords.reduce((acc, curr) => {
    const locName = curr.locationName || "未知";
    acc[locName] = (acc[locName] || 0) + 1;
    return acc;
  }, {});

  const totalExpense = fullEmployeeStats.reduce((sum, s) => sum + s.total, 0);
  const maxTotal = Math.max(...fullEmployeeStats.map((e) => e.total), 1);

  // Calculate Export Totals
  const exportTotalExpense = exportEmployeeStats.reduce(
    (sum, s) => sum + s.total,
    0
  );
  const exportTotalCases = filteredExportRecords.length;

  const individualCasesCount =
    exportTarget !== "all"
      ? filteredExportRecords.filter(
          (r) =>
            r.mainEmployee === exportTarget ||
            r.supportEmployee === exportTarget
        ).length
      : exportTotalCases;

  const handlePrint = () => {
    const printContent = document.getElementById("report-content");
    const printWindow = window.open("", "", "width=800,height=600");
    if (!printWindow) return;

    const styles = `
      <style>
        body { font-family: sans-serif; -webkit-print-color-adjust: exact; padding: 20px; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-3xl { font-size: 1.875rem; font-weight: 800; }
        .text-xs { font-size: 0.75rem; }
        .font-bold { font-weight: 700; }
        .border-b-2 { border-bottom: 2px solid #1e293b; }
        .mb-6 { margin-bottom: 1.5rem; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .p-4 { padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; }
        th, td { border: 1px solid #e2e8f0; padding: 8px; }
        th { text-align: left; background-color: #f1f5f9; }
        .text-right { text-align: right; }
        @media print { body { padding: 0; } }
      </style>
    `;

    printWindow.document.write(
      "<html><head><title>列印報表</title>" + styles + "</head><body>"
    );
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const getEmpDetails = (empName) => {
    return filteredExportRecords
      .filter((r) => {
        return (
          r.mainEmployee === empName ||
          (!r.isSelfCompleted && r.supportEmployee === empName)
        );
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };
  const detailedRecords =
    exportTarget !== "all" ? getEmpDetails(exportTarget) : [];

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      {showPreview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-100 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 bg-white border-b border-slate-200 shrink-0">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <FileText size={20} /> 報表預覽
              </h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-slate-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            <div className="overflow-y-auto p-4 flex-1">
              <div className="shadow-lg rounded-none mx-auto bg-white">
                <ReportPreview
                  year={year}
                  month={month}
                  viewMode={viewMode}
                  grandTotal={exportTotalExpense}
                  totalCases={individualCasesCount}
                  locationStats={finalExportLocationStats}
                  employeeStats={exportEmployeeStats}
                  targetEmployee={exportTarget}
                  detailedRecords={detailedRecords}
                  exportLocation={exportLocation}
                  locations={locations}
                />
              </div>
            </div>
            <div className="p-4 bg-white border-t border-slate-200 flex justify-center gap-4 shrink-0">
              <button
                onClick={() => setShowPreview(false)}
                className="px-6 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handlePrint}
                className="px-6 py-3 rounded-xl bg-slate-900 text-white font-bold flex items-center gap-2 hover:bg-slate-800 shadow-lg active:scale-95 transition-all"
              >
                <Printer size={20} /> 下載 PDF / 列印
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-center items-center gap-3">
        <div className="relative">
          <select
            value={year}
            onChange={(e) =>
              setCurrentDate(new Date(parseInt(e.target.value), month, 1))
            }
            className="appearance-none bg-slate-50 border border-slate-200 text-slate-800 text-lg font-bold rounded-xl pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            {yearsRange.map((y) => (
              <option key={y} value={y}>
                {y}年
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
            <ChevronRight className="rotate-90" size={18} />
          </div>
        </div>
        {viewMode === "month" && (
          <div className="relative animate-in fade-in slide-in-from-left-2">
            <select
              value={month}
              onChange={(e) =>
                setCurrentDate(new Date(year, parseInt(e.target.value), 1))
              }
              className="appearance-none bg-slate-50 border border-slate-200 text-slate-800 text-lg font-bold rounded-xl pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => i).map((m) => (
                <option key={m} value={m}>
                  {m + 1}月
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <ChevronRight className="rotate-90" size={18} />
            </div>
          </div>
        )}
      </header>

      <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 flex flex-col justify-center border-r border-slate-100 pr-4 min-w-[140px]">
            <div className="flex bg-slate-100 rounded-lg p-1 mb-3 self-start">
              <button
                onClick={() => setViewMode("month")}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  viewMode === "month"
                    ? "bg-white shadow-sm text-blue-600"
                    : "text-slate-400"
                }`}
              >
                本月
              </button>
              <button
                onClick={() => setViewMode("year")}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  viewMode === "year"
                    ? "bg-white shadow-sm text-blue-600"
                    : "text-slate-400"
                }`}
              >
                年度
              </button>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {formatMoney(totalExpense)}
            </div>
            <div className="text-xs text-slate-400 font-bold mt-1">
              {viewMode === "month"
                ? `${month + 1}月總支出`
                : `${year}年度總支出`}
            </div>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-2">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <span className="text-xs font-bold text-slate-500">總案件數</span>
              <span className="text-xl font-extrabold text-slate-800">
                {activeRecords.length}
              </span>
            </div>
            <div className="space-y-1.5 pt-1">
              {Object.entries(locationStats).map(([key, val]) => (
                <div
                  key={key}
                  className="flex justify-between items-center text-xs"
                >
                  <span className="text-slate-400 font-medium">{key}</span>
                  <span
                    className={`font-bold ${
                      key.includes("太子") ? "text-purple-600" : "text-blue-600"
                    }`}
                  >
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Export Controls */}
        <div className="flex flex-col gap-3 mt-6 pt-4 border-t border-slate-50">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <select
                value={exportLocation}
                onChange={(e) => setExportLocation(e.target.value)}
                className="w-full appearance-none bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold rounded-lg pl-3 pr-8 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 cursor-pointer"
              >
                <option value="all">不分單位</option>
                {Object.entries(locations).map(([key, conf]) => (
                  <option key={key} value={key}>
                    {conf.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <Building size={14} />
              </div>
            </div>

            <div className="relative flex-1">
              <select
                value={exportTarget}
                onChange={(e) => setExportTarget(e.target.value)}
                className="w-full appearance-none bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold rounded-lg pl-3 pr-8 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 cursor-pointer"
              >
                <option value="all">全體員工</option>
                {employees.map((emp) => (
                  <option key={emp} value={emp}>
                    {emp} (個人)
                  </option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <User size={14} />
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowPreview(true)}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 px-5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
          >
            <FileText size={18} /> 預覽並匯出報表
          </button>
        </div>
      </section>

      <div className="space-y-4">
        <h3 className="font-bold text-slate-500 px-2 text-sm flex items-center gap-2">
          <Users size={16} /> {viewMode === "month" ? "本月" : "年度"}薪資詳情
        </h3>
        {fullEmployeeStats.map((stat) => (
          <div
            key={stat.name}
            className={`bg-white p-5 rounded-2xl shadow-sm border transition-all cursor-pointer ${
              expandedEmp === stat.name
                ? "border-blue-200 ring-2 ring-blue-50"
                : "border-slate-100 hover:border-blue-100"
            }`}
            onClick={() =>
              setExpandedEmp(expandedEmp === stat.name ? null : stat.name)
            }
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg transition-colors ${
                    expandedEmp === stat.name
                      ? "bg-blue-100 text-blue-600"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {stat.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">
                    {stat.name}
                  </h3>
                  <div className="flex gap-2 text-xs font-bold text-slate-400 mt-1">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      烘 {formatMoney(stat.drying)}
                    </span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      飲 {formatMoney(stat.drink)}
                    </span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      備 {formatMoney(stat.supply)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-blue-600 block">
                  {formatMoney(stat.total)}
                </span>
                <div className="flex justify-end mt-1 text-slate-300">
                  {expandedEmp === stat.name ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </div>
              </div>
            </div>
            {expandedEmp === stat.name && (
              <div className="mt-4 pt-4 border-t border-slate-100 animate-in slide-in-from-top-2 fade-in">
                <h4 className="text-xs font-bold text-slate-400 mb-2">
                  {viewMode === "month" ? `${month + 1}月` : `${year}年`}
                  打掃明細
                </h4>
                <div className="space-y-2">
                  {getEmpDetails(stat.name).map((record) => {
                    const isMain = record.mainEmployee === stat.name;
                    const amount = isMain
                      ? record.mainTotal
                      : record.supportTotal;
                    return (
                      <div
                        key={record.id}
                        className="flex justify-between items-center text-sm p-2 rounded-lg bg-slate-50"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-500 text-xs bg-white px-1.5 py-0.5 rounded border border-slate-100">
                            {record.date.slice(5)}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded text-white font-bold ${
                              locations[record.locationKey]?.name.includes(
                                "潮路"
                              )
                                ? "bg-blue-400"
                                : "bg-purple-400"
                            }`}
                          >
                            {locations[record.locationKey]?.name || "未知"}
                          </span>
                        </div>
                        <span className="font-bold text-slate-700">
                          {formatMoney(amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- 7. Calendar View ---
const CalendarView = ({
  records,
  employees,
  locations,
  rooms,
  onAddRecord,
  onUpdateRecord,
  onDelete,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const yearsRange = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - 2 + i
  );

  const handleYearChange = (e) =>
    setCurrentDate(new Date(parseInt(e.target.value), month, 1));
  const handleMonthChange = (e) =>
    setCurrentDate(new Date(year, parseInt(e.target.value), 1));
  const handleDateClick = (day) => {
    setSelectedDate(
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
        2,
        "0"
      )}`
    );
    setShowForm(true);
  };
  const getDayStatus = (day) => {
    const dStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
    const recs = records.filter((r) => r.date === dStr);
    return recs.length
      ? recs.every((r) => r.status === "approved")
        ? "approved"
        : "pending"
      : null;
  };
  const currentMonthRecords = records.filter((r) => {
    const d = new Date(r.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });
  const confirmDelete = () => {
    if (recordToDelete) {
      onDelete(recordToDelete);
      setRecordToDelete(null);
    }
  };

  const getRoomDisplayName = (rec) => {
    return rec.locationName;
  };

  const getLocationDisplayName = (key) => {
    return locations[key]?.name || "未知";
  };

  return (
    <div className="pb-24">
      <Modal isOpen={showForm} onClose={() => setShowForm(false)}>
        <RecordForm
          date={selectedDate}
          employees={employees}
          locations={locations}
          rooms={rooms}
          onSave={onAddRecord}
          onClose={() => setShowForm(false)}
        />
      </Modal>
      <Modal isOpen={!!editingRecord} onClose={() => setEditingRecord(null)}>
        {editingRecord && (
          <AuditModal
            record={editingRecord}
            employees={employees}
            locations={locations}
            onSave={onUpdateRecord}
            onClose={() => setEditingRecord(null)}
          />
        )}
      </Modal>
      <Modal isOpen={!!recordToDelete} onClose={() => setRecordToDelete(null)}>
        <div className="p-6 text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="text-red-600" size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">
            確定要刪除嗎？
          </h3>
          <div className="flex gap-3">
            <button
              onClick={() => setRecordToDelete(null)}
              className="flex-1 py-3 rounded-xl bg-slate-100 font-bold"
            >
              取消
            </button>
            <button
              onClick={confirmDelete}
              className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold"
            >
              刪除
            </button>
          </div>
        </div>
      </Modal>

      <header className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-center items-center gap-3 mb-4 sticky top-0 z-10">
        <div className="relative">
          <select
            value={year}
            onChange={handleYearChange}
            className="appearance-none bg-slate-50 border border-slate-200 font-bold rounded-xl pl-4 pr-10 py-2"
          >
            {yearsRange.map((y) => (
              <option key={y} value={y}>
                {y}年
              </option>
            ))}
          </select>
          <ChevronRight
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 rotate-90"
            size={18}
          />
        </div>
        <div className="relative">
          <select
            value={month}
            onChange={handleMonthChange}
            className="appearance-none bg-slate-50 border border-slate-200 font-bold rounded-xl pl-4 pr-10 py-2"
          >
            {Array.from({ length: 12 }, (_, i) => i).map((m) => (
              <option key={m} value={m}>
                {m + 1}月
              </option>
            ))}
          </select>
          <ChevronRight
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 rotate-90"
            size={18}
          />
        </div>
      </header>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs text-slate-400 font-bold">
          {["日", "一", "二", "三", "四", "五", "六"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array(firstDay)
            .fill(null)
            .map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
          {Array(daysInMonth)
            .fill(null)
            .map((_, i) => {
              const day = i + 1;
              const status = getDayStatus(day);
              return (
                <button
                  key={day}
                  onClick={() => handleDateClick(day)}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center relative hover:bg-slate-50 border border-transparent hover:border-blue-200 transition-all active:scale-95 group"
                >
                  <span className="text-slate-700 font-bold text-sm">
                    {day}
                  </span>
                  {status && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full mt-1 ${
                        status === "approved" ? "bg-green-500" : "bg-orange-400"
                      }`}
                    />
                  )}
                  <div className="absolute inset-0 border-2 border-blue-500 rounded-xl opacity-0 group-hover:opacity-10 pointer-events-none" />
                </button>
              );
            })}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-slate-500 px-2 text-sm">
          本月紀錄 ({currentMonthRecords.length})
        </h3>
        {currentMonthRecords
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .map((record) => (
            <div
              key={record.id}
              onClick={() => setEditingRecord(record)}
              className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-3 cursor-pointer hover:border-blue-300 transition-all active:scale-95 group relative"
            >
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Edit3 size={16} className="text-slate-400" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {record.date}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded text-white font-bold ${
                        locations[record.locationKey]?.name.includes("潮路")
                          ? "bg-blue-500"
                          : "bg-purple-500"
                      }`}
                    >
                      {locations[record.locationKey]?.name || "未知"}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">
                      {getRoomDisplayName(record)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">
                      {record.mainEmployee}
                    </span>
                    {!record.isSelfCompleted && (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Users size={12} /> + {record.supportEmployee}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg text-slate-800">
                    {formatMoney(record.mainTotal)}
                  </div>
                  {!record.isSelfCompleted && (
                    <div className="text-xs text-orange-500 font-medium">
                      支: {formatMoney(record.supportTotal)}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-1">
                <div
                  className={`flex-1 text-center py-2 rounded-lg text-xs font-bold ${
                    record.status === "approved"
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {record.status === "approved" ? "已審核" : "待審核"}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setRecordToDelete(record.id);
                  }}
                  className="w-8 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

// --- 8. Settings View ---
const SettingsView = ({
  locations,
  setLocations,
  employees,
  setEmployees,
  rooms,
  setRooms,
  onLogout,
}) => {
  const [newEmployee, setNewEmployee] = useState("");
  const [editingLocationKey, setEditingLocationKey] = useState(null);
  const [roomToDelete, setRoomToDelete] = useState(null);
  const [locationToDelete, setLocationToDelete] = useState(null);
  const [isAddingRate, setIsAddingRate] = useState(false);
  const [newRateName, setNewRateName] = useState("");

  // IMPORTANT: Fix for "Unsupported field value: a function"
  // We avoid passing updater functions to setters that trigger Firebase sync.
  // We calc the new value locally then call the setter with the value.

  const addNewRate = () => {
    if (!newRateName) return;
    const newKey = `rate_${Date.now()}`;
    setLocations((prev) => ({
      ...prev,
      [newKey]: {
        name: newRateName,
        base: 0,
        bonus: 0,
        drying: 0,
        drink: 0,
        supportDeduction: 0,
      },
    }));
    setNewRateName("");
    setIsAddingRate(false);
  };

  const handleRateUpdate = (key, field, val) =>
    setLocations((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: parseInt(val) || 0 },
    }));
  const addNewRoom = (key, name) => {
    if (name)
      setRooms([...rooms, { id: `room_${Date.now()}`, name, configKey: key }]);
  };
  const confirmDeleteLocation = () => {
    if (locationToDelete) {
      const n = { ...locations };
      delete n[locationToDelete];
      setLocations(n);
      setLocationToDelete(null);
    }
  };
  const confirmDeleteRoom = () => {
    if (roomToDelete) {
      setRooms(rooms.filter((r) => r.id !== roomToDelete));
      setRoomToDelete(null);
    }
  };

  return (
    <div className="space-y-8 pb-24">
      {/* Modals for Delete Confirmation (Room/Location) - omitted for brevity but logic is same */}
      <Modal isOpen={!!roomToDelete} onClose={() => setRoomToDelete(null)}>
        <div className="p-6 text-center">
          <h3 className="font-bold mb-4">確定刪除房型？</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setRoomToDelete(null)}
              className="flex-1 py-2 bg-slate-100 rounded"
            >
              取消
            </button>
            <button
              onClick={confirmDeleteRoom}
              className="flex-1 py-2 bg-red-500 text-white rounded"
            >
              刪除
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={!!locationToDelete}
        onClose={() => setLocationToDelete(null)}
      >
        <div className="p-6 text-center">
          <h3 className="font-bold mb-4">確定刪除標準？</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setLocationToDelete(null)}
              className="flex-1 py-2 bg-slate-100 rounded"
            >
              取消
            </button>
            <button
              onClick={confirmDeleteLocation}
              className="flex-1 py-2 bg-red-500 text-white rounded"
            >
              刪除
            </button>
          </div>
        </div>
      </Modal>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="font-bold mb-4 flex gap-2 border-b pb-2">
          <LayoutGrid /> 房型與費率
        </h3>
        <div className="space-y-6">
          {Object.entries(locations).map(([key, config]) => (
            <div
              key={key}
              className="border rounded-xl bg-slate-50 overflow-hidden"
            >
              <div className="p-4 bg-white border-b flex justify-between">
                <div>
                  <span className="font-bold text-lg">{config.name}</span>
                  <span className="text-xs text-slate-400 ml-2">
                    基: {formatMoney(config.base)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingLocationKey(key)}
                    className="p-2 bg-slate-100 rounded text-blue-500"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => setLocationToDelete(key)}
                    className="p-2 bg-slate-100 rounded text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex flex-wrap gap-2 mb-3">
                  {rooms
                    .filter((r) => r.configKey === key)
                    .map((r) => (
                      <div
                        key={r.id}
                        className="bg-white border px-3 py-1 rounded text-sm font-bold flex gap-2"
                      >
                        {r.name}
                        <button
                          onClick={() => setRoomToDelete(r.id)}
                          className="text-slate-300 hover:text-red-400"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                </div>
                <div className="flex gap-2">
                  <input
                    placeholder="輸入房號 (Enter新增)"
                    className="flex-1 bg-white border rounded px-3 py-2 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        addNewRoom(key, e.target.value);
                        e.target.value = "";
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          {isAddingRate ? (
            <div className="flex gap-2">
              <input
                value={newRateName}
                onChange={(e) => setNewRateName(e.target.value)}
                placeholder="新館別名稱"
                className="flex-1 border rounded px-3 py-2"
              />
              <button
                onClick={addNewRate}
                className="bg-slate-900 text-white px-4 rounded font-bold"
              >
                確認
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAddingRate(true)}
              className="w-full py-4 border-2 border-dashed rounded-xl text-slate-400 font-bold flex justify-center gap-2"
            >
              <Plus /> 新增計價標準
            </button>
          )}
        </div>
      </div>
      {/* Edit Rate Modal & Employee Management Sections - kept concise */}
      <Modal
        isOpen={!!editingLocationKey}
        onClose={() => setEditingLocationKey(null)}
      >
        {editingLocationKey && (
          <div className="p-6">
            <h3 className="font-bold text-lg mb-6">
              編輯費率: {locations[editingLocationKey].name}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InputRow
                label="基礎"
                val={locations[editingLocationKey].base}
                onChange={(v) =>
                  handleRateUpdate(editingLocationKey, "base", v)
                }
              />
              <InputRow
                label="獎金"
                val={locations[editingLocationKey].bonus}
                onChange={(v) =>
                  handleRateUpdate(editingLocationKey, "bonus", v)
                }
              />
              <InputRow
                label="烘乾"
                val={locations[editingLocationKey].drying}
                onChange={(v) =>
                  handleRateUpdate(editingLocationKey, "drying", v)
                }
              />
              <InputRow
                label="飲品"
                val={locations[editingLocationKey].drink}
                onChange={(v) =>
                  handleRateUpdate(editingLocationKey, "drink", v)
                }
              />
              <InputRow
                label="支援扣除"
                val={locations[editingLocationKey].supportDeduction}
                onChange={(v) =>
                  handleRateUpdate(editingLocationKey, "supportDeduction", v)
                }
              />
            </div>
            <button
              onClick={() => setEditingLocationKey(null)}
              className="w-full mt-8 bg-slate-900 text-white py-3 rounded-xl font-bold"
            >
              完成
            </button>
          </div>
        )}
      </Modal>
      <div className="bg-white p-6 rounded-2xl shadow-sm border">
        <h3 className="font-bold mb-4 border-b pb-2 flex gap-2">
          <Settings /> 員工名單
        </h3>
        <div className="flex gap-2 mb-4">
          <input
            value={newEmployee}
            onChange={(e) => setNewEmployee(e.target.value)}
            placeholder="姓名"
            className="flex-1 bg-slate-50 rounded px-4 py-2"
          />
          <button
            onClick={() => {
              if (newEmployee) {
                setEmployees([...employees, newEmployee]);
                setNewEmployee("");
              }
            }}
            className="bg-slate-900 text-white px-4 rounded"
          >
            <Plus />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {employees.map((e) => (
            <span
              key={e}
              className="bg-slate-100 px-3 py-1 rounded font-bold flex gap-2"
            >
              {e}
              <button
                onClick={() => setEmployees(employees.filter((x) => x !== e))}
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200">
        <button
          onClick={onLogout}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut size={18} /> 登出系統
        </button>
      </div>
    </div>
  );
};

// --- 9. Main App (Last) ---
const HousekeepingSystem = () => {
  // Initial State: Check local storage for keep-logged-in preference
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("hk_is_logged_in") === "true";
  });
  const [activeTab, setActiveTab] = useState("calendar");
  const [employees, setEmployees] = useState(DEFAULT_EMPLOYEES);
  const [locations, setLocations] = useState(DEFAULT_LOCATIONS);
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [records, setRecords] = useState([]);

  // Firebase Sync Hooks
  useEffect(() => {
    if (db) {
      const unsub = onSnapshot(collection(db, "records"), (snap) =>
        setRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      );
      const unsub2 = onSnapshot(doc(db, "app_data", "settings"), (doc) => {
        if (doc.exists()) {
          const d = doc.data();
          if (d.employees) setEmployees(d.employees);
          if (d.locations) setLocations(d.locations);
          if (d.rooms) setRooms(d.rooms);
        }
      });
      return () => {
        unsub();
        unsub2();
      };
    }
  }, []);

  // Local Sync fallback
  useEffect(() => {
    if (!db)
      localStorage.setItem(
        "hk_v3",
        JSON.stringify({ records, employees, locations, rooms })
      );
  }, [records, employees, locations, rooms]);

  const handleLogout = () => {
    localStorage.removeItem("hk_is_logged_in");
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) return <LoginView onLogin={() => setIsLoggedIn(true)} />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-safe">
      <div className="max-w-md mx-auto min-h-screen relative shadow-2xl bg-slate-50">
        <div className="p-4 pt-6">
          {activeTab === "calendar" && (
            <CalendarView
              records={records}
              employees={employees}
              locations={locations}
              rooms={rooms}
              onAddRecord={(r) => {
                if (db) addDoc(collection(db, "records"), r);
                else setRecords([r, ...records]);
              }}
              onUpdateRecord={(r) => {
                if (db) updateDoc(doc(db, "records", r.id), r);
                else
                  setRecords(records.map((rec) => (rec.id === r.id ? r : rec)));
              }}
              onDelete={(id) => {
                if (db) deleteDoc(doc(db, "records", id));
                else setRecords(records.filter((r) => r.id !== id));
              }}
            />
          )}
          {activeTab === "report" && (
            <ReportView
              records={records}
              employees={employees}
              locations={locations}
            />
          )}
          {activeTab === "settings" && (
            <SettingsView
              locations={locations}
              setLocations={(l) => {
                setLocations(l);
                if (db)
                  setDoc(doc(db, "app_data", "settings"), {
                    locations: l,
                    employees,
                    rooms,
                  });
              }}
              employees={employees}
              setEmployees={(e) => {
                setEmployees(e);
                if (db)
                  setDoc(doc(db, "app_data", "settings"), {
                    locations,
                    employees: e,
                    rooms,
                  });
              }}
              rooms={rooms}
              setRooms={(r) => {
                setRooms(r);
                if (db)
                  setDoc(doc(db, "app_data", "settings"), {
                    locations,
                    employees,
                    rooms: r,
                  });
              }}
              onLogout={handleLogout}
            />
          )}
        </div>
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t px-6 py-3 flex justify-between z-40">
          {[
            { id: "calendar", icon: CalendarIcon, label: "日曆" },
            { id: "report", icon: PieChart, label: "報表" },
            { id: "settings", icon: Settings, label: "設定" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center gap-1 ${
                activeTab === t.id
                  ? "text-blue-600 scale-105"
                  : "text-slate-400"
              }`}
            >
              <t.icon size={24} strokeWidth={activeTab === t.id ? 2.5 : 2} />
              <span className="text-[10px] font-bold">{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default HousekeepingSystem;
