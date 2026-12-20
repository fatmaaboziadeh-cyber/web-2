// (function () {
//   // مفاتيح LocalStorage المشتركة مع ملفات index.html و script.js
//   const STORAGE_KEYS = {
//     meals: "meals",
//     orders: "orders",
//     reservations: "reservations",
//     theme: "theme"
//   };

//   const DEFAULT_MEALS = [
//     { id: 1, name: "مشويات مشكلة ملكية", category: "مشويات", price: 18.50 },
//     { id: 2, name: "دبل تشيز برجر كلاسيك", category: "برجر", price: 11.00 },
//     { id: 3, name: "شاورما عربي إكسترا", category: "مشويات", price: 8.50 },
//     { id: 4, name: "كنافة نابلسية ساخنة", category: "حلويات", price: 6.00 }
//   ];

//   const DEFAULT_ORDERS = [
//     { id: "ORD-01", customer: "أحمد خالد", details: "2× مشويات مشكلة", total: 37.00, status: "قيد التحضير" },
//     { id: "ORD-02", customer: "سارة محمود", details: "1× دبل تشيز برجر", total: 11.00, status: "تم التوصيل" },
//     { id: "ORD-03", customer: "عمر حسن", details: "3× شاورما عربي", total: 25.50, status: "قيد التحضير" }
//   ];

//   const DEFAULT_RESERVATIONS = [
//     { id: "RES-01", customer: "محمد علي", guests: "4 أشخاص", date: "2026-12-07 20:00" },
//     { id: "RES-02", customer: "ليلى يوسف", guests: "شخصان (2)", date: "2026-12-08 19:30" }
//   ];

//   function loadState(key, fallback) {
//     try {
//       const raw = localStorage.getItem(key);
//       if (!raw) {
//         const seeded = fallback.map(item => ({ ...item }));
//         localStorage.setItem(key, JSON.stringify(seeded));
//         return seeded;
//       }
//       const parsed = JSON.parse(raw);
//       return Array.isArray(parsed) ? parsed : fallback.map(item => ({ ...item }));
//     } catch (err) {
//       return fallback.map(item => ({ ...item }));
//     }
//   }

//   function saveState(key, data) {
//     try {
//       localStorage.setItem(key, JSON.stringify(data));
//     } catch (err) {
//       // تجاهل أخطاء التخزين
//     }
//   }

//   let meals = loadState(STORAGE_KEYS.meals, DEFAULT_MEALS);
//   let orders = loadState(STORAGE_KEYS.orders, DEFAULT_ORDERS);
//   let reservations = loadState(STORAGE_KEYS.reservations, DEFAULT_RESERVATIONS);

//   const mealsTableBody = document.getElementById("mealsTableBody");
//   const ordersTableBody = document.getElementById("ordersTableBody");
//   const reservationsTableBody = document.getElementById("reservationsTableBody");
//   const mealSearchInput = document.getElementById("mealSearch");
//   const addMealForm = document.getElementById("addMealForm");
//   const themeToggleBtn = document.getElementById("themeToggleBtn");
//   const sidebar = document.getElementById("sidebar");
//   const menuToggleBtn = document.getElementById("menuToggleBtn");
//   const toastEl = document.getElementById("toast");

//   let toastTimer = null;

//   function showToast(message, isError = false) {
//     toastEl.textContent = message;
//     toastEl.classList.toggle("error", isError);
//     toastEl.classList.add("show");
//     if (toastTimer) clearTimeout(toastTimer);
//     toastTimer = setTimeout(() => {
//       toastEl.classList.remove("show");
//     }, 2600);
//   }

//   function updateKPIs() {
//     const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
//     document.getElementById("kpiRevenue").textContent = "$" + totalRevenue.toFixed(2);
//     document.getElementById("kpiOrders").textContent = String(orders.length);
//     document.getElementById("kpiMeals").textContent = String(meals.length);
//     document.getElementById("kpiReservations").textContent = String(reservations.length);
//   }

//   function escapeHtml(str) {
//     return String(str)
//       .replace(/&/g, "&amp;")
//       .replace(/</g, "&lt;")
//       .replace(/>/g, "&gt;")
//       .replace(/"/g, "&quot;")
//       .replace(/'/g, "&#39;");
//   }

//   function formatOrderDetails(order) {
//     if (Array.isArray(order.items) && order.items.length > 0) {
//       return order.items
//         .map(item => `${item.quantity}× ${item.name}`)
//         .join("، ");
//     }
//     return order.details || "—";
//   }

//   function formatGuests(guests) {
//     const g = String(guests || "").trim();
//     if (g === "2") return "شخصان (2)";
//     if (g === "4") return "4 أشخاص";
//     if (g === "6") return "6 أشخاص";
//     if (g === "8") return "+8 أشخاص";
//     return g || "—";
//   }

//   function formatReservationDate(rawDate) {
//     return String(rawDate || "—").replace("T", " ");
//   }

//   function renderMeals() {
//     const query = mealSearchInput.value.trim().toLowerCase();
//     const filtered = meals.filter(m => String(m.name || "").toLowerCase().includes(query));

//     if (filtered.length === 0) {
//       mealsTableBody.innerHTML = '<tr><td colspan="5" class="empty-row">لا توجد وجبات مطابقة للبحث</td></tr>';
//       return;
//     }

//     mealsTableBody.innerHTML = filtered.map((meal, index) => `
//       <tr>
//         <td>${index + 1}</td>
//         <td>${escapeHtml(meal.name)}</td>
//         <td>${escapeHtml(meal.category)}</td>
//         <td class="price-cell">$${Number(meal.price).toFixed(2)}</td>
//         <td>
//           <button type="button" class="btn-action btn-danger" data-action="delete-meal" data-id="${escapeHtml(meal.id)}">حذف</button>
//         </td>
//       </tr>
//     `).join("");
//   }

//   function renderOrders() {
//     if (orders.length === 0) {
//       ordersTableBody.innerHTML = '<tr><td colspan="6" class="empty-row">لا توجد طلبات واردة حالياً</td></tr>';
//       return;
//     }

//     ordersTableBody.innerHTML = orders.map(order => {
//       const statusText = order.status || "قيد التحضير";
//       const isDone = statusText === "تم التوصيل";
//       const badgeClass = isDone ? "badge-done" : "badge-pending";
//       const detailsText = formatOrderDetails(order);
//       return `
//         <tr>
//           <td><span class="order-id">#${escapeHtml(order.id)}</span></td>
//           <td>${escapeHtml(order.customer)}</td>
//           <td>${escapeHtml(detailsText)}</td>
//           <td class="price-cell">$${Number(order.total || 0).toFixed(2)}</td>
//           <td><span class="badge ${badgeClass}">${escapeHtml(statusText)}</span></td>
//           <td>
//             <button type="button" class="btn-action btn-success" data-action="toggle-order" data-id="${escapeHtml(order.id)}">تبديل</button>
//           </td>
//         </tr>
//       `;
//     }).join("");
//   }

//   function renderReservations() {
//     if (reservations.length === 0) {
//       reservationsTableBody.innerHTML = '<tr><td colspan="4" class="empty-row">لا توجد حجوزات طاولات حالياً</td></tr>';
//       return;
//     }

//     reservationsTableBody.innerHTML = reservations.map(res => {
//       const customerName = res.customer || res.name || "—";
//       const guestsText = formatGuests(res.guests);
//       const timeText = formatReservationDate(res.date || res.time);
//       return `
//         <tr>
//           <td>${escapeHtml(customerName)}</td>
//           <td>${escapeHtml(guestsText)}</td>
//           <td class="price-cell">${escapeHtml(timeText)}</td>
//           <td>
//             <button type="button" class="btn-action btn-danger" data-action="cancel-reservation" data-id="${escapeHtml(res.id)}">إلغاء</button>
//           </td>
//         </tr>
//       `;
//     }).join("");
//   }

//   function renderAll() {
//     renderMeals();
//     renderOrders();
//     renderReservations();
//     updateKPIs();
//   }

//   addMealForm.addEventListener("submit", function (e) {
//     e.preventDefault();
//     const nameInput = document.getElementById("mealName");
//     const categoryInput = document.getElementById("mealCategory");
//     const priceInput = document.getElementById("mealPrice");

//     const name = nameInput.value.trim();
//     const category = categoryInput.value;
//     const price = parseFloat(priceInput.value);

//     if (!name) {
//       showToast("يرجى إدخال اسم الوجبة", true);
//       nameInput.focus();
//       return;
//     }

//     if (isNaN(price) || price <= 0) {
//       showToast("يرجى إدخال سعر صحيح أكبر من صفر", true);
//       priceInput.focus();
//       return;
//     }

//     const nextId = meals.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;
//     meals.push({ id: nextId, name, category, price });
//     saveState(STORAGE_KEYS.meals, meals);

//     addMealForm.reset();
//     renderMeals();
//     updateKPIs();
//     showToast("تمت إضافة الوجبة إلى القائمة بنجاح");
//   });

//   mealSearchInput.addEventListener("input", renderMeals);

//   mealsTableBody.addEventListener("click", function (e) {
//     const btn = e.target.closest("[data-action='delete-meal']");
//     if (!btn) return;
//     const id = String(btn.dataset.id);
//     meals = meals.filter(m => String(m.id) !== id);
//     saveState(STORAGE_KEYS.meals, meals);
//     renderMeals();
//     updateKPIs();
//     showToast("تم حذف الوجبة من القائمة");
//   });

//   ordersTableBody.addEventListener("click", function (e) {
//     const btn = e.target.closest("[data-action='toggle-order']");
//     if (!btn) return;
//     const id = String(btn.dataset.id);
//     orders = orders.map(order => {
//       if (String(order.id) === id) {
//         return {
//           ...order,
//           status: order.status === "قيد التحضير" ? "تم التوصيل" : "قيد التحضير"
//         };
//       }
//       return order;
//     });
//     saveState(STORAGE_KEYS.orders, orders);
//     renderOrders();
//     showToast("تم تحديث حالة الطلب");
//   });

//   reservationsTableBody.addEventListener("click", function (e) {
//     const btn = e.target.closest("[data-action='cancel-reservation']");
//     if (!btn) return;
//     const id = String(btn.dataset.id);
//     reservations = reservations.filter(r => String(r.id) !== id);
//     saveState(STORAGE_KEYS.reservations, reservations);
//     renderReservations();
//     updateKPIs();
//     showToast("تم إلغاء الحجز بنجاح");
//   });

//   function applyTheme(isDark) {
//     document.body.classList.toggle("dark-mode", isDark);
//     themeToggleBtn.textContent = isDark ? "☀️ الوضع النهاري" : "🌙 الوضع الليلي";
//   }

//   let isDarkTheme = false;
//   try {
//     isDarkTheme = localStorage.getItem(STORAGE_KEYS.theme) === "dark";
//   } catch (err) {
//     isDarkTheme = false;
//   }
//   applyTheme(isDarkTheme);

//   themeToggleBtn.addEventListener("click", function () {
//     isDarkTheme = !isDarkTheme;
//     applyTheme(isDarkTheme);
//     try {
//       localStorage.setItem(STORAGE_KEYS.theme, isDarkTheme ? "dark" : "light");
//     } catch (err) {
//       // تجاهل أخطاء التخزين
//     }
//   });

//   // مزامنة تلقائية عند إضافة طلب أو حجز من صفحة الزبائن
//   window.addEventListener("storage", function (e) {
//     if (e.key === STORAGE_KEYS.orders) {
//       orders = loadState(STORAGE_KEYS.orders, DEFAULT_ORDERS);
//       renderOrders();
//       updateKPIs();
//     } else if (e.key === STORAGE_KEYS.reservations) {
//       reservations = loadState(STORAGE_KEYS.reservations, DEFAULT_RESERVATIONS);
//       renderReservations();
//       updateKPIs();
//     } else if (e.key === STORAGE_KEYS.meals) {
//       meals = loadState(STORAGE_KEYS.meals, DEFAULT_MEALS);
//       renderMeals();
//       updateKPIs();
//     } else if (e.key === STORAGE_KEYS.theme) {
//       isDarkTheme = e.newValue === "dark";
//       applyTheme(isDarkTheme);
//     }
//   });

//   document.querySelectorAll(".nav-link").forEach(link => {
//     link.addEventListener("click", function () {
//       document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
//       this.classList.add("active");
//       sidebar.classList.remove("open");
//     });
//   });

//   menuToggleBtn.addEventListener("click", function () {
//     sidebar.classList.toggle("open");
//   });

//   renderAll();
// })();