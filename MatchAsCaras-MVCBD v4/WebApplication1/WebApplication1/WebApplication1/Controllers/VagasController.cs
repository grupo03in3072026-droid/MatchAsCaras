using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    public class VagasController : Controller
    {
        private readonly AppDbContext _context;

        // O ASP.NET injeta o banco de dados aqui automaticamente
        public VagasController(AppDbContext context)
        {
            _context = context;
        }

        // GET: /Vagas
        public async Task<IActionResult> Index()
        {
            // Busca no banco apenas as vagas com status "Ativa", da mais recente para a mais antiga
            var vagas = await _context.Vagas
                .Where(v => v.status == "Ativa")
                .OrderByDescending(v => v.dt_hr)
                .ToListAsync();

            // Envia essas vagas para a View (tela)
            return View(vagas);
        }
    }
}