using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    public class CandidatoController : Controller
    {
        private readonly AppDbContext _context;

        public CandidatoController(AppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // MÉTODO AUXILIAR: pega o candidato logado
        // ==========================================
        private async Task<Candidato?> ObterCandidatoLogado()
        {
            var idUsuarioClaim = User.FindFirst("id_usuario")?.Value;
            if (string.IsNullOrEmpty(idUsuarioClaim))
                return null;

            int idUsuario = int.Parse(idUsuarioClaim);

            return await _context.Candidatos
                .Include(c => c.Usuario)
                .FirstOrDefaultAsync(c => c.id_usuario == idUsuario);
        }

        // ==========================================
        // PÁGINAS SIMPLES
        // ==========================================
        public IActionResult Ajuda() => View();
        public IActionResult Avaliacao() => View();

        // ==========================================
        // INDEX (painel do candidato)
        // ==========================================
        public async Task<IActionResult> Index()
        {
            var candidato = await ObterCandidatoLogado();
            if (candidato == null)
                return RedirectToAction("Login", "Usuario");

            // Pega os IDs das candidaturas do candidato
            var idsCandidaturas = await _context.Candidaturas
                .Where(c => c.id_candidato == candidato.id_candidato)
                .Select(c => c.id)
                .ToListAsync();

            ViewBag.NomeCandidato = candidato.nome;
            ViewBag.Candidaturas = idsCandidaturas.Count;

            ViewBag.Entrevistas = await _context.Entrevistas
                .CountAsync(e => idsCandidaturas.Contains(e.id_candidatura));

            return View();
        }

        // ==========================================
        // VAGAS (lista de vagas)
        // ==========================================
        public async Task<IActionResult> Vagas()
        {
            var listaVagas = await _context.Vagas.ToListAsync();
            return View(listaVagas);
        }

        // ==========================================
        // PERFIL (dados do candidato logado)
        // ==========================================
        public async Task<IActionResult> Perfil()
        {
            var candidato = await ObterCandidatoLogado();
            if (candidato == null)
                return RedirectToAction("Login", "Usuario");

            return View(candidato);
        }

        // ==========================================
        // HISTÓRICO
        // ==========================================
        public async Task<IActionResult> Historico()
        {
            var candidato = await ObterCandidatoLogado();
            if (candidato == null)
                return RedirectToAction("Login", "Usuario");

            var historico = await _context.CandidatoHistoricos
                .Where(h => h.id_candidato == candidato.id_candidato)
                .ToListAsync();

            return View(historico);
        }

        // ==========================================
        // CHAT
        // ==========================================
        public async Task<IActionResult> Chat()
        {
            var candidato = await ObterCandidatoLogado();
            if (candidato == null)
                return RedirectToAction("Login", "Usuario");

            var conversas = await _context.Conversas
                .Where(c => c.id_candidato == candidato.id_candidato)
                .ToListAsync();

            return View(conversas);
        }

        // ==========================================
        // CANDIDATAR
        // ==========================================
        [HttpPost]
        public async Task<IActionResult> Candidatar(int idVaga)
        {
            var candidato = await ObterCandidatoLogado();
            if (candidato == null)
                return RedirectToAction("Login", "Usuario");

            var novaCandidatura = new Candidatura
            {
                id_vaga = idVaga,
                id_candidato = candidato.id_candidato,
                dt_candidatura = DateTime.Now,
                status = "Enviada"
            };

            _context.Candidaturas.Add(novaCandidatura);
            await _context.SaveChangesAsync();

            return RedirectToAction("Vagas");
        }
    }
}