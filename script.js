document.addEventListener('DOMContentLoaded', () => {
    let orders = JSON.parse(localStorage.getItem('oms_orders')) || [];

    // --- NAVIGATION LOGIC ---
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-page');
            navItems.forEach(i => i.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));
            
            item.classList.add('active');
            document.getElementById(target).classList.add('active');
            if(target === 'dashboard') updateDashboard();
            if(target === 'history') renderHistory();
        });
    });

    // --- THEME LOGIC ---
    const themeBtn = document.getElementById('theme-toggle');
    if(localStorage.getItem('dark-mode') === 'true') document.body.classList.add('dark-mode');
    
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('dark-mode', document.body.classList.contains('dark-mode'));
    });

    // --- ORDER LOGIC ---
    const addBtn = document.getElementById('addOrderBtn');
    addBtn.addEventListener('click', () => {
        const name = document.getElementById('custName').value;
        const select = document.getElementById('prodSelect');
        const price = parseInt(select.value);
        const prodName = select.options[select.selectedIndex].text.split(' - ')[0];

        if(!name) return alert("Please enter a customer name");

        const order = {
            id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
            customer: name,
            product: prodName,
            amount: price,
            date: new Date().toLocaleDateString()
        };

        orders.push(order);
        localStorage.setItem('oms_orders', JSON.stringify(orders));
        alert("Order Recorded!");
        document.getElementById('custName').value = '';
    });

    // --- DASHBOARD & HISTORY ---
    function updateDashboard() {
        const total = orders.reduce((sum, o) => sum + o.amount, 0);
        document.getElementById('total-orders').innerText = orders.length;
        document.getElementById('total-revenue').innerText = total.toLocaleString();
    }

    window.renderHistory = function(filterTerm = "") {
        const tbody = document.querySelector('#historyTable tbody');
        tbody.innerHTML = orders
            .filter(o => o.customer.toLowerCase().includes(filterTerm.toLowerCase()))
            .map((o, index) => `
                <tr>
                    <td>${o.id}</td>
                    <td>${o.customer}</td>
                    <td>$${o.amount}</td>
                    <td><span style="color: #10b981">● Completed</span></td>
                    <td><button class="del-btn" onclick="deleteOrder(${index})">🗑 Delete</button></td>
                </tr>
            `).reverse().join('');
    };

    window.deleteOrder = function(index) {
        if(confirm("Delete this order?")) {
            orders.splice(orders.length - 1 - index, 1);
            localStorage.setItem('oms_orders', JSON.stringify(orders));
            renderHistory();
        }
    };

    // Search bar listener
    document.getElementById('searchOrder').addEventListener('input', (e) => {
        renderHistory(e.target.value);
    });

    updateDashboard(); // Run once on load
});

// --- EXPORT TO CSV ---
function exportToCSV() {
    const orders = JSON.parse(localStorage.getItem('oms_orders')) || [];
    let csv = "ID,Customer,Product,Amount,Date\n";
    orders.forEach(o => {
        csv += `${o.id},${o.customer},${o.product},${o.amount},${o.date}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'oms_report.csv';
    a.click();
}